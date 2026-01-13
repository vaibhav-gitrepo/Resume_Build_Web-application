
import React, { useState, useEffect } from 'react';
import { ResumeData, TemplateType, AISuggestion, SectionKey } from './types';
import { INITIAL_RESUME_DATA, TEMPLATES } from './constants';
import Editor from './components/Editor';
import Preview from './components/Preview';
import { generateBulletPoints, improveSummary, getOverallFeedback, suggestIndustryKeywords, improveSectionWithAction } from './services/geminiService';
// Added missing Plus icon to the lucide-react imports
import { Download, LayoutTemplate, Briefcase, Zap, X, Sparkles, Check, Trash2, SearchCheck, RotateCcw, Save, Plus } from 'lucide-react';

const STORAGE_KEY = 'resume_architect_persistence';

const App: React.FC = () => {
  // Initialize state from localStorage if available
  const [data, setData] = useState<ResumeData>(() => {
    const saved = localStorage.getItem(`${STORAGE_KEY}_data`);
    return saved ? JSON.parse(saved) : INITIAL_RESUME_DATA;
  });
  
  const [template, setTemplate] = useState<TemplateType>(() => {
    const saved = localStorage.getItem(`${STORAGE_KEY}_template`);
    return (saved as TemplateType) || 'classic';
  });
  
  const [sectionOrder, setSectionOrder] = useState<SectionKey[]>(() => {
    const saved = localStorage.getItem(`${STORAGE_KEY}_order`);
    return saved ? JSON.parse(saved) : ['summary', 'experience', 'internships', 'skills', 'education'];
  });

  const [jobDescription, setJobDescription] = useState('');
  const [isGenerating, setIsGenerating] = useState(false);
  const [showAIInsights, setShowAIInsights] = useState(false);
  const [aiSuggestions, setAiSuggestions] = useState<AISuggestion[]>([]);
  const [activeInsightSection, setActiveInsightSection] = useState<string | null>(null);
  const [saveStatus, setSaveStatus] = useState<'saved' | 'saving'>('saved');

  // Persistence Effects
  useEffect(() => {
    setSaveStatus('saving');
    localStorage.setItem(`${STORAGE_KEY}_data`, JSON.stringify(data));
    localStorage.setItem(`${STORAGE_KEY}_template`, template);
    localStorage.setItem(`${STORAGE_KEY}_order`, JSON.stringify(sectionOrder));
    
    const timer = setTimeout(() => setSaveStatus('saved'), 1000);
    return () => clearTimeout(timer);
  }, [data, template, sectionOrder]);

  const handleReset = () => {
    if (window.confirm("Are you sure you want to clear all progress and start fresh? This cannot be undone.")) {
      setData(INITIAL_RESUME_DATA);
      setTemplate('classic');
      setSectionOrder(['summary', 'experience', 'internships', 'skills', 'education']);
      setJobDescription('');
      localStorage.removeItem(`${STORAGE_KEY}_data`);
      localStorage.removeItem(`${STORAGE_KEY}_template`);
      localStorage.removeItem(`${STORAGE_KEY}_order`);
    }
  };

  const handleExportPDF = () => {
    const element = document.getElementById('resume-content');
    if (!element) return;
    const opt = { 
      margin: 0, 
      filename: `Resume_${data.personalInfo.fullName.replace(/\s+/g, '_')}.pdf`, 
      html2canvas: { scale: 2, useCORS: true }, 
      jsPDF: { unit: 'in', format: 'letter', orientation: 'portrait' } 
    };
    // @ts-ignore
    window.html2pdf().from(element).set(opt).save();
  };

  const handleMoveSection = (index: number, direction: 'up' | 'down') => {
    const newOrder = [...sectionOrder];
    const target = direction === 'up' ? index - 1 : index + 1;
    if (target < 0 || target >= newOrder.length) return;
    [newOrder[index], newOrder[target]] = [newOrder[target], newOrder[index]];
    setSectionOrder(newOrder);
  };

  const handleGenerateBullets = async (sectionType: 'experience' | 'internships', id: string) => {
    if (!jobDescription) return alert("Add a Job Description first!");
    setIsGenerating(true);
    const item = sectionType === 'experience' ? data.experience.find(e => e.id === id) : data.internships.find(i => i.id === id);
    if (item) {
      const bullets = await generateBulletPoints(sectionType === 'experience' ? (item as any).position : (item as any).role, jobDescription);
      if (bullets.length > 0) {
        setData(prev => ({
          ...prev,
          [sectionType]: (prev as any)[sectionType].map((it: any) => it.id === id ? { ...it, description: bullets } : it)
        }));
      }
    }
    setIsGenerating(false);
  };

  const handleImproveSummary = async () => {
    if (!jobDescription) return alert("Add a Job Description first!");
    setIsGenerating(true);
    const suggestions = await improveSummary(data.personalInfo.summary, jobDescription);
    setAiSuggestions(suggestions);
    setActiveInsightSection('Summary Rewrites & Tips');
    setShowAIInsights(true);
    setIsGenerating(false);
  };

  const handleOverallReview = async () => {
    if (!jobDescription) return alert("Paste a Job Description to get a custom review!");
    setIsGenerating(true);
    const suggestions = await getOverallFeedback(data, jobDescription);
    setAiSuggestions(suggestions);
    setActiveInsightSection('Overall Resume Audit');
    setShowAIInsights(true);
    setIsGenerating(false);
  };

  const applySuggestion = (suggestion: AISuggestion) => {
    if (suggestion.type === 'replacement' && suggestion.targetValue) {
      setData(prev => ({
        ...prev,
        personalInfo: { ...prev.personalInfo, summary: suggestion.targetValue! }
      }));
    } else if (suggestion.type === 'keyword' && suggestion.targetValue) {
      setData(prev => ({ ...prev, skills: Array.from(new Set([...prev.skills, suggestion.targetValue!])) }));
    }
    setAiSuggestions(prev => prev.filter(s => s !== suggestion));
    if (aiSuggestions.length <= 1) setShowAIInsights(false);
  };

  const handleImproveSection = async (key: SectionKey) => {
    if (key === 'summary') return handleImproveSummary();
    setIsGenerating(true);
    const suggestions = await improveSectionWithAction(key, '', jobDescription);
    setAiSuggestions(suggestions);
    setActiveInsightSection(`Advice for ${key}`);
    setShowAIInsights(true);
    setIsGenerating(false);
  };

  return (
    <div className="min-h-screen bg-slate-50">
      <nav className="bg-white border-b sticky top-0 z-30 px-6 py-4 flex justify-between items-center shadow-sm">
        <div className="flex items-center gap-4">
          <div className="flex items-center gap-2">
            <Zap size={20} className="text-indigo-600" fill="currentColor" />
            <h1 className="text-xl font-black bg-clip-text text-transparent bg-gradient-to-r from-indigo-600 to-purple-600">ResumeBuilder AI</h1>
          </div>
          <div className={`flex items-center gap-1.5 px-3 py-1 rounded-full text-[10px] font-bold uppercase tracking-widest transition-colors ${saveStatus === 'saving' ? 'bg-amber-50 text-amber-600' : 'bg-green-50 text-green-600'}`}>
            {saveStatus === 'saving' ? <Save size={12} className="animate-pulse" /> : <Check size={12} />}
            {saveStatus === 'saving' ? 'Saving...' : 'Draft Saved'}
          </div>
        </div>
        
        <div className="flex items-center gap-4">
          <div className="flex bg-slate-100 p-1 rounded-lg">
            {TEMPLATES.map(t => (
              <button 
                key={t.id} 
                onClick={() => setTemplate(t.id as TemplateType)} 
                className={`px-4 py-1.5 rounded-md text-xs font-bold transition-all ${template === t.id ? 'bg-white text-indigo-600 shadow-sm' : 'text-slate-400 hover:text-slate-600'}`}
              >
                {t.name}
              </button>
            ))}
          </div>
          
          <button 
            onClick={handleReset} 
            className="p-2 text-slate-400 hover:text-red-500 hover:bg-red-50 rounded-lg transition-all"
            title="Reset to Initial Data"
          >
            <RotateCcw size={18} />
          </button>

          <button 
            onClick={handleOverallReview} 
            className="flex items-center gap-2 bg-purple-100 text-purple-700 px-4 py-2 rounded-lg font-bold text-xs hover:bg-purple-200 transition-all"
          >
            <SearchCheck size={16} /> Audit Resume
          </button>
          
          <button 
            onClick={handleExportPDF} 
            className="bg-indigo-600 text-white px-5 py-2 rounded-lg font-bold text-xs shadow-lg hover:bg-indigo-700 transition-all flex items-center gap-2"
          >
            <Download size={16}/>Export
          </button>
        </div>
      </nav>

      <main className="max-w-7xl mx-auto px-6 py-8 grid grid-cols-1 lg:grid-cols-12 gap-10">
        <div className="lg:col-span-7 space-y-8">
          <section className="bg-gradient-to-br from-indigo-600 to-purple-700 p-6 rounded-2xl shadow-xl text-white">
            <div className="flex items-center gap-2 mb-3">
              <Briefcase size={20} />
              <h2 className="text-lg font-bold tracking-tight">Target Job Description</h2>
            </div>
            <textarea 
              className="w-full bg-white/10 border border-white/20 rounded-xl p-4 text-white placeholder:text-white/40 focus:bg-white/20 focus:outline-none min-h-[120px] text-sm transition-all" 
              placeholder="Paste the job you're targeting to enable AI tailoring..." 
              value={jobDescription} 
              onChange={(e) => setJobDescription(e.target.value)} 
            />
          </section>
          
          <Editor 
            data={data} 
            sectionOrder={sectionOrder} 
            onChange={setData} 
            onMoveSection={handleMoveSection} 
            onGenerateBullets={handleGenerateBullets} 
            onImproveSection={handleImproveSection} 
            onSuggestKeywords={async () => {
              if (!jobDescription) return alert("Add a Job Description first!");
              setIsGenerating(true); 
              setAiSuggestions(await suggestIndustryKeywords(jobDescription)); 
              setActiveInsightSection('Technical Keywords'); 
              setShowAIInsights(true); 
              setIsGenerating(false);
            }} 
            isGenerating={isGenerating} 
          />
        </div>

        <div className="lg:col-span-5 relative">
          <div className="flex items-center gap-2 mb-4 text-slate-500 font-bold text-xs uppercase tracking-[0.2em]">
            <LayoutTemplate size={16} /> Live Tailored Preview
          </div>
          <Preview data={data} template={template} />

          {showAIInsights && (
            <div className="fixed top-24 right-6 w-96 bg-white shadow-2xl rounded-2xl border z-50 overflow-hidden animate-in slide-in-from-right duration-300">
              <div className="bg-indigo-600 p-4 text-white flex justify-between items-center">
                <div className="flex items-center gap-2 font-black text-xs uppercase tracking-widest">
                  <Sparkles size={16} /> {activeInsightSection}
                </div>
                <button onClick={() => setShowAIInsights(false)} className="p-1 hover:bg-indigo-500 rounded transition-colors">
                  <X size={16}/>
                </button>
              </div>
              <div className="p-5 space-y-6 max-h-[70vh] overflow-y-auto">
                 {['rewrites', 'tips', 'general'].map(cat => {
                   const filtered = aiSuggestions.filter(s => s.category === cat || (!s.category && cat === 'general'));
                   if (filtered.length === 0) return null;
                   return (
                     <div key={cat} className="space-y-3">
                       <h3 className="text-[10px] font-black uppercase text-slate-400 tracking-widest border-b border-slate-100 pb-1">
                         {cat === 'rewrites' ? 'Recommended Rewrites' : cat === 'tips' ? 'Actionable Tips' : 'General Advice'}
                       </h3>
                       {filtered.map((s, idx) => (
                         <div key={idx} className={`p-4 rounded-xl text-sm leading-relaxed transition-all ${s.type === 'replacement' ? 'bg-indigo-50 border border-indigo-100' : 'bg-slate-50 border border-slate-100'}`}>
                           <p className="italic text-slate-700 mb-3">"{s.text}"</p>
                           {s.type === 'replacement' && (
                             <button onClick={() => applySuggestion(s)} className="w-full bg-white text-indigo-600 border border-indigo-200 py-2 rounded-lg font-bold text-xs hover:bg-indigo-600 hover:text-white transition-all flex items-center justify-center gap-2 shadow-sm">
                               <Check size={14} /> Apply Rewrite
                             </button>
                           )}
                           {s.type === 'keyword' && (
                             <button onClick={() => applySuggestion(s)} className="w-full bg-white text-indigo-600 border border-indigo-200 py-2 rounded-lg font-bold text-xs hover:bg-indigo-600 hover:text-white transition-all flex items-center justify-center gap-2 shadow-sm">
                               <Plus size={14} /> Add Keyword
                             </button>
                           )}
                         </div>
                       ))}
                     </div>
                   );
                 })}
                 {aiSuggestions.length === 0 && <div className="text-center py-10 text-slate-400 text-xs">All suggestions addressed!</div>}
              </div>
              <div className="p-4 bg-slate-50 border-t flex gap-2">
                <button onClick={() => { setAiSuggestions([]); setShowAIInsights(false); }} className="flex-grow py-2.5 border bg-white rounded-lg text-xs font-bold text-slate-400 hover:bg-slate-50 transition-colors">
                  Dismiss All
                </button>
              </div>
            </div>
          )}
        </div>
      </main>
      
      {isGenerating && (
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm z-[100] flex items-center justify-center">
          <div className="bg-white p-10 rounded-[2.5rem] shadow-2xl flex flex-col items-center gap-6 animate-in zoom-in duration-300">
            <div className="relative">
              <div className="animate-spin rounded-full h-16 w-16 border-4 border-indigo-100 border-t-indigo-600"></div>
              <div className="absolute inset-0 flex items-center justify-center">
                 <Sparkles size={24} className="text-indigo-600 animate-pulse" />
              </div>
            </div>
            <div className="text-center">
              <h3 className="font-black text-slate-900 uppercase tracking-widest text-sm">Gemini is Architecting...</h3>
              <p className="text-xs text-slate-500 mt-2 font-medium">Analyzing context & tailoring content for high impact</p>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default App;
