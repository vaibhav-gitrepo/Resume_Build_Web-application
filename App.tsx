
import React, { useState, useEffect } from 'react';
import { ResumeData, TemplateType, AISuggestion, SectionKey, User, DatabaseConfig } from './types';
import { INITIAL_RESUME_DATA, TEMPLATES } from './constants';
import Editor from './components/Editor';
import Preview from './components/Preview';
import AuthManager from './components/AuthManager';
import { storage } from './services/storageService';
import { generateBulletPoints, improveSummary, suggestIndustryKeywords, improveSectionWithAction, improveProjectDescription } from './services/geminiService';
import { Download, LayoutTemplate, Briefcase, Zap, X, Sparkles, Check, Save, LogOut, User as UserIcon, Database, Globe, Server, Settings2, FileText } from 'lucide-react';

const App: React.FC = () => {
  const [currentUser, setCurrentUser] = useState<User | null>(null);
  const [data, setData] = useState<ResumeData>({ ...INITIAL_RESUME_DATA, id: 'temp', userId: 'none', updatedAt: Date.now(), projects: [] });
  const [template, setTemplate] = useState<TemplateType>('classic');
  const [sectionOrder, setSectionOrder] = useState<SectionKey[]>(['summary', 'experience', 'internships', 'projects', 'skills', 'education']);
  const [jobDescription, setJobDescription] = useState('');
  const [isGenerating, setIsGenerating] = useState(false);
  const [showAIInsights, setShowAIInsights] = useState(false);
  const [showSettings, setShowSettings] = useState(false);
  const [aiSuggestions, setAiSuggestions] = useState<AISuggestion[]>([]);
  const [activeInsightSection, setActiveInsightSection] = useState<string | null>(null);
  const [saveStatus, setSaveStatus] = useState<'saved' | 'saving'>('saved');
  
  const [dbConfig, setDbConfig] = useState<DatabaseConfig>(storage.getConfig());

  const handleAuthSuccess = async (user: User) => {
    setCurrentUser(user);
    const userResume = await storage.getResumeForUser(user.id);
    if (userResume) {
      setData({ ...userResume, projects: userResume.projects || [] });
    } else {
      const newResume = { 
        ...INITIAL_RESUME_DATA, 
        id: Math.random().toString(36).substr(2, 9), 
        userId: user.id,
        updatedAt: Date.now(),
        projects: []
      };
      setData(newResume);
      await storage.saveResume(newResume);
    }
  };

  const handleLogout = () => {
    setCurrentUser(null);
    setData({ ...INITIAL_RESUME_DATA, id: 'temp', userId: 'none', updatedAt: Date.now(), projects: [] });
  };

  const handleSaveDbConfig = () => {
    storage.setConfig(dbConfig);
    setShowSettings(false);
    alert("Connection updated. Verify by reloading or attempting to save.");
  };

  useEffect(() => {
    const performSave = async () => {
      if (currentUser && data.userId !== 'none') {
        setSaveStatus('saving');
        await storage.saveResume(data);
        setTimeout(() => setSaveStatus('saved'), 800);
      }
    };
    performSave();
  }, [data, currentUser]);

  const handleExportPDF = () => {
    const element = document.getElementById('resume-content');
    if (!element) return;
    const opt = { 
      margin: 0, 
      filename: `Resume_${data.personalInfo.fullName.replace(/\s+/g, '_')}.pdf`, 
      html2canvas: { scale: 3, useCORS: true }, 
      jsPDF: { unit: 'in', format: 'letter', orientation: 'portrait' } 
    };
    // @ts-ignore
    window.html2pdf().from(element).set(opt).save();
  };

  const handleExportDocx = () => {
    const element = document.getElementById('resume-content');
    if (!element) return;
    const header = "<html xmlns:o='urn:schemas-microsoft-com:office:office' xmlns:w='urn:schemas-microsoft-com:office:word' xmlns='http://www.w3.org/TR/REC-html40'><head><meta charset='utf-8'><title>Resume</title></head><body>";
    const footer = "</body></html>";
    const sourceHTML = header + element.innerHTML + footer;
    
    const source = 'data:application/vnd.ms-word;charset=utf-8,' + encodeURIComponent(sourceHTML);
    const fileDownload = document.createElement("a");
    document.body.appendChild(fileDownload);
    fileDownload.href = source;
    fileDownload.download = `Resume_${data.personalInfo.fullName.replace(/\s+/g, '_')}.doc`;
    fileDownload.click();
    document.body.removeChild(fileDownload);
  };

  const handleMoveSection = (index: number, direction: 'up' | 'down') => {
    const newOrder = [...sectionOrder];
    const target = direction === 'up' ? index - 1 : index + 1;
    if (target < 0 || target >= newOrder.length) return;
    [newOrder[index], newOrder[target]] = [newOrder[target], newOrder[index]];
    setSectionOrder(newOrder);
  };

  const handleGenerateBullets = async (sectionType: 'experience' | 'internships', id: string) => {
    if (!jobDescription) return alert("Paste a Job Description first!");
    setIsGenerating(true);
    const item = sectionType === 'experience' ? data.experience.find(e => e.id === id) : data.internships.find(i => i.id === id);
    if (item) {
      const bullets = await generateBulletPoints(
        sectionType === 'experience' ? (item as any).position : (item as any).role, 
        jobDescription,
        item.description.join('. ')
      );
      if (bullets.length > 0) {
        setData(prev => ({
          ...prev,
          [sectionType]: (prev as any)[sectionType].map((it: any) => it.id === id ? { ...it, description: bullets } : it)
        }));
      }
    }
    setIsGenerating(false);
  };

  const handleImproveProject = async (projectId: string) => {
    if (!jobDescription) return alert("Add a Job Description first!");
    const project = data.projects.find(p => p.id === projectId);
    if (!project) return;
    setIsGenerating(true);
    const improvedDesc = await improveProjectDescription(project.name, project.description, jobDescription);
    setData(prev => ({
      ...prev,
      projects: prev.projects.map(p => p.id === projectId ? { ...p, description: improvedDesc } : p)
    }));
    setIsGenerating(false);
  };

  const handleImproveSection = async (key: SectionKey) => {
    if (!jobDescription) return alert("Add a Job Description first!");
    setIsGenerating(true);
    let suggestions: AISuggestion[] = [];
    if (key === 'summary') {
      suggestions = await improveSummary(data.personalInfo.summary, jobDescription);
    } else {
      suggestions = await improveSectionWithAction(key, '', jobDescription);
    }
    setAiSuggestions(suggestions);
    setActiveInsightSection(`Audit: ${key}`);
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

  if (!currentUser) {
    return <AuthManager onAuthSuccess={handleAuthSuccess} />;
  }

  return (
    <div className="min-h-screen bg-slate-50">
      <nav className="bg-white border-b sticky top-0 z-30 px-6 py-4 flex justify-between items-center shadow-sm">
        <div className="flex items-center gap-6">
          <div className="flex items-center gap-2">
            <Zap size={20} className="text-indigo-600" fill="currentColor" />
            <h1 className="text-xl font-black bg-clip-text text-transparent bg-gradient-to-r from-indigo-600 to-purple-600">AI Resume Architect</h1>
          </div>
          <div className={`flex items-center gap-1.5 px-3 py-1 rounded-full text-[10px] font-bold uppercase tracking-widest ${saveStatus === 'saving' ? 'bg-amber-50 text-amber-600' : 'bg-green-50 text-green-600'}`}>
            {saveStatus === 'saving' ? <Save size={12} className="animate-pulse" /> : <Check size={12} />}
            {saveStatus === 'saving' ? 'Saving' : 'Synced'}
          </div>
        </div>
        
        <div className="flex items-center gap-4">
          <div className="flex bg-slate-100 p-1 rounded-lg">
            {TEMPLATES.map(t => (
              <button 
                key={t.id} 
                onClick={() => setTemplate(t.id as TemplateType)} 
                className={`px-4 py-1.5 rounded-md text-[10px] font-black uppercase tracking-widest transition-all ${template === t.id ? 'bg-white text-indigo-600 shadow-sm' : 'text-slate-400 hover:text-slate-600'}`}
              >
                {t.name}
              </button>
            ))}
          </div>
          
          <button onClick={() => setShowSettings(true)} className="p-2 text-slate-400 hover:text-indigo-600 bg-white border rounded-xl transition-all"><Settings2 size={20} /></button>

          <div className="flex items-center gap-2">
            <button onClick={handleExportPDF} className="bg-slate-900 text-white px-4 py-2.5 rounded-xl font-bold text-[10px] uppercase tracking-widest shadow-lg hover:bg-slate-800 transition-all flex items-center gap-2"><Download size={14}/>PDF</button>
            <button onClick={handleExportDocx} className="bg-white border border-slate-200 text-slate-700 px-4 py-2.5 rounded-xl font-bold text-[10px] uppercase tracking-widest hover:bg-slate-50 transition-all flex items-center gap-2"><FileText size={14}/>DOCX</button>
          </div>

          <div className="flex items-center gap-2 ml-2 bg-slate-50 px-3 py-1.5 rounded-xl border">
            <span className="text-[10px] font-black text-slate-400 max-w-[100px] truncate">{currentUser.email}</span>
            <button onClick={handleLogout} className="p-1 text-slate-300 hover:text-red-500 transition-colors"><LogOut size={16} /></button>
          </div>
        </div>
      </nav>

      <main className="max-w-7xl mx-auto px-6 py-8 grid grid-cols-1 lg:grid-cols-12 gap-10">
        <div className="lg:col-span-7 space-y-8">
          <section className="bg-indigo-900 p-8 rounded-[2.5rem] shadow-2xl text-white relative overflow-hidden">
             <div className="absolute top-0 right-0 w-64 h-64 bg-indigo-500/20 blur-3xl -mr-20 -mt-20"></div>
            <div className="relative z-10">
              <div className="flex items-center gap-2 mb-4">
                <Briefcase size={20} className="text-indigo-300" />
                <h2 className="text-sm font-black uppercase tracking-widest text-indigo-100">Target Role Parameters</h2>
              </div>
              <textarea 
                className="w-full bg-white/10 border border-white/20 rounded-2xl p-5 text-white placeholder:text-white/30 focus:bg-white/15 focus:outline-none min-h-[140px] text-sm leading-relaxed transition-all" 
                placeholder="Paste the job requirements here..." 
                value={jobDescription} 
                onChange={(e) => setJobDescription(e.target.value)} 
              />
            </div>
          </section>
          
          <Editor 
            data={data} 
            sectionOrder={sectionOrder} 
            onChange={setData} 
            onMoveSection={handleMoveSection} 
            onGenerateBullets={handleGenerateBullets} 
            onImproveProject={handleImproveProject}
            onImproveSection={handleImproveSection} 
            onSuggestKeywords={async () => {
              if (!jobDescription) return alert("Paste a JD first!");
              setIsGenerating(true); 
              setAiSuggestions(await suggestIndustryKeywords(jobDescription)); 
              setActiveInsightSection('Keywords'); 
              setShowAIInsights(true); 
              setIsGenerating(false);
            }} 
            isGenerating={isGenerating} 
          />
        </div>

        <div className="lg:col-span-5">
           <div className="sticky top-28">
            <div className="flex items-center gap-2 mb-4 text-slate-400 font-black text-[9px] uppercase tracking-[0.3em]">
              <LayoutTemplate size={14} /> Real-time Architectural Rendering
            </div>
            <Preview data={data} template={template} />
          </div>

          {showAIInsights && (
            <div className="fixed top-24 right-6 w-[380px] bg-white shadow-2xl rounded-[2rem] border z-50 overflow-hidden animate-in slide-in-from-right duration-500">
              <div className="bg-indigo-600 p-5 text-white flex justify-between items-center">
                <div className="flex items-center gap-3">
                  <Sparkles size={18} />
                  <span className="font-black text-[10px] uppercase tracking-widest">{activeInsightSection}</span>
                </div>
                <button onClick={() => setShowAIInsights(false)} className="hover:opacity-60 transition-opacity"><X size={18}/></button>
              </div>
              <div className="p-6 space-y-4 max-h-[60vh] overflow-y-auto bg-slate-50/30">
                 {aiSuggestions.map((s, idx) => (
                   <div key={idx} className="bg-white p-4 rounded-2xl border border-slate-100 shadow-sm animate-in zoom-in duration-300">
                     <div className="flex justify-between items-start mb-2">
                        <span className="text-[8px] font-black uppercase text-indigo-400 bg-indigo-50 px-2 py-0.5 rounded tracking-widest">{s.type}</span>
                        {(s.type === 'replacement' || s.type === 'keyword') && (
                          <button onClick={() => applySuggestion(s)} className="text-[9px] font-black text-indigo-600 border border-indigo-200 px-3 py-1 rounded-full hover:bg-indigo-600 hover:text-white transition-all">Apply</button>
                        )}
                     </div>
                     <p className="text-xs leading-relaxed text-slate-700 italic font-medium">"{s.text}"</p>
                   </div>
                 ))}
              </div>
            </div>
          )}
        </div>
      </main>

      {/* Settings Modal */}
      {showSettings && (
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-md z-[100] flex items-center justify-center p-6">
          <div className="bg-white max-w-lg w-full rounded-[3rem] shadow-2xl overflow-hidden animate-in zoom-in duration-300">
            <div className="p-8 border-b flex justify-between items-center bg-slate-50/50">
              <div>
                <h2 className="text-2xl font-black text-slate-900 tracking-tight">System Infrastructure</h2>
                <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mt-1">Data Storage & API Management</p>
              </div>
              <button onClick={() => setShowSettings(false)} className="text-slate-300 hover:text-slate-600 transition-colors"><X size={24} /></button>
            </div>
            <div className="p-10 space-y-8">
              <div className="grid grid-cols-2 gap-4">
                 <button onClick={() => setDbConfig({...dbConfig, type: 'local'})} className={`flex flex-col items-center gap-3 p-6 rounded-[2rem] border-2 transition-all ${dbConfig.type === 'local' ? 'border-indigo-600 bg-indigo-50 shadow-inner' : 'border-slate-100 hover:border-slate-200'}`}>
                   <Server className={dbConfig.type === 'local' ? 'text-indigo-600' : 'text-slate-300'} />
                   <span className="text-[10px] font-black uppercase tracking-widest">Local Node</span>
                 </button>
                 <button onClick={() => setDbConfig({...dbConfig, type: 'remote'})} className={`flex flex-col items-center gap-3 p-6 rounded-[2rem] border-2 transition-all ${dbConfig.type === 'remote' ? 'border-indigo-600 bg-indigo-50 shadow-inner' : 'border-slate-100 hover:border-slate-200'}`}>
                   <Globe className={dbConfig.type === 'remote' ? 'text-indigo-600' : 'text-slate-300'} />
                   <span className="text-[10px] font-black uppercase tracking-widest">Remote API</span>
                 </button>
              </div>

              {dbConfig.type === 'remote' && (
                <div className="space-y-4 animate-in slide-in-from-top duration-300">
                  <div className="space-y-1">
                    <label className="text-[10px] font-black uppercase tracking-widest text-slate-400 ml-1">Endpoint URL</label>
                    <input type="text" placeholder="https://api.yourdomain.com/v1" value={dbConfig.remoteUrl || ''} onChange={(e) => setDbConfig({...dbConfig, remoteUrl: e.target.value})} className="w-full border-2 border-slate-100 p-4 rounded-2xl text-sm focus:border-indigo-500 outline-none transition-all" />
                  </div>
                  <div className="space-y-1">
                    <label className="text-[10px] font-black uppercase tracking-widest text-slate-400 ml-1">Authentication Secret</label>
                    <input type="password" placeholder="Bearer Token" value={dbConfig.authToken || ''} onChange={(e) => setDbConfig({...dbConfig, authToken: e.target.value})} className="w-full border-2 border-slate-100 p-4 rounded-2xl text-sm focus:border-indigo-500 outline-none transition-all" />
                  </div>
                </div>
              )}
            </div>
            <div className="p-8 bg-slate-50 flex gap-4">
              <button onClick={() => setShowSettings(false)} className="flex-1 py-4 bg-white border border-slate-200 rounded-2xl text-[10px] font-black uppercase tracking-widest text-slate-400 hover:bg-slate-100 transition-colors">Abort</button>
              <button onClick={handleSaveDbConfig} className="flex-1 py-4 bg-slate-900 text-white rounded-2xl text-[10px] font-black uppercase tracking-widest hover:bg-slate-800 transition-all shadow-xl shadow-slate-200">Initialize Link</button>
            </div>
          </div>
        </div>
      )}
      
      {isGenerating && (
        <div className="fixed inset-0 bg-slate-950/80 backdrop-blur-xl z-[100] flex items-center justify-center">
          <div className="flex flex-col items-center gap-8 text-center px-6">
            <div className="relative">
              <div className="w-24 h-24 border-4 border-indigo-500/20 rounded-full animate-ping"></div>
              <div className="absolute inset-0 flex items-center justify-center">
                <Sparkles className="text-indigo-400 animate-pulse" size={32} />
              </div>
            </div>
            <div>
              <h3 className="text-white text-lg font-black uppercase tracking-[0.5em]">Gemini AI Analysis</h3>
              <p className="text-slate-400 text-xs mt-3 max-w-sm leading-relaxed">Synthesizing keywords, auditing formatting standards, and tailoring content for maximum impact...</p>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default App;
