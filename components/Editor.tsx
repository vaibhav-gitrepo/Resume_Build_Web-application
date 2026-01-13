
import React, { useState } from 'react';
import { ResumeData, Experience, Education, Project, SectionKey, Internship } from '../types';
import { Plus, Trash2, Sparkles, ChevronUp, ChevronDown, X, Tag } from 'lucide-react';

interface EditorProps {
  data: ResumeData;
  sectionOrder: SectionKey[];
  onChange: (newData: ResumeData) => void;
  onMoveSection: (index: number, direction: 'up' | 'down') => void;
  onGenerateBullets: (sectionType: 'experience' | 'internships', id: string) => void;
  onImproveSection: (section: SectionKey) => void;
  onSuggestKeywords: () => void;
  isGenerating: boolean;
}

const Editor: React.FC<EditorProps> = ({ 
  data, 
  sectionOrder, 
  onChange, 
  onMoveSection, 
  onGenerateBullets, 
  onImproveSection, 
  onSuggestKeywords,
  isGenerating 
}) => {
  const [skillInput, setSkillInput] = useState('');

  const updatePersonalInfo = (field: keyof typeof data.personalInfo, value: string) => {
    onChange({
      ...data,
      personalInfo: { ...data.personalInfo, [field]: value }
    });
  };

  const addExperience = () => {
    const newExp: Experience = {
      id: Math.random().toString(36).substr(2, 9),
      company: '',
      position: '',
      location: '',
      startDate: '',
      endDate: '',
      description: [''],
    };
    onChange({ ...data, experience: [...data.experience, newExp] });
  };

  const addInternship = () => {
    const newInt: Internship = {
      id: Math.random().toString(36).substr(2, 9),
      organization: '',
      role: '',
      location: '',
      startDate: '',
      endDate: '',
      description: [''],
    };
    onChange({ ...data, internships: [...data.internships, newInt] });
  };

  const updateInternship = (id: string, field: keyof Internship, value: any) => {
    onChange({
      ...data,
      internships: data.internships.map(i => i.id === id ? { ...i, [field]: value } : i)
    });
  };

  const removeInternship = (id: string) => {
    onChange({ ...data, internships: data.internships.filter(i => i.id !== id) });
  };

  const handleAddSkill = (e?: React.KeyboardEvent) => {
    if (e && e.key !== 'Enter') return;
    if (e) e.preventDefault();
    
    const trimmedSkill = skillInput.trim();
    if (trimmedSkill && !data.skills.includes(trimmedSkill)) {
      onChange({ ...data, skills: [...data.skills, trimmedSkill] });
      setSkillInput('');
    }
  };

  const removeSkill = (index: number) => {
    onChange({ ...data, skills: data.skills.filter((_, i) => i !== index) });
  };

  const renderSection = (key: SectionKey, index: number) => {
    const header = (
      <div className="flex items-center justify-between mb-4 border-b border-slate-100 pb-2">
        <div className="flex items-center gap-3">
          <div className="flex flex-col gap-0.5">
            <button 
              disabled={index === 0}
              onClick={() => onMoveSection(index, 'up')}
              className="text-slate-400 hover:text-indigo-600 disabled:opacity-20"
            >
              <ChevronUp size={16} />
            </button>
            <button 
              disabled={index === sectionOrder.length - 1}
              onClick={() => onMoveSection(index, 'down')}
              className="text-slate-400 hover:text-indigo-600 disabled:opacity-20"
            >
              <ChevronDown size={16} />
            </button>
          </div>
          <h2 className="text-xl font-bold text-slate-800 capitalize">{key}</h2>
        </div>
        <div className="flex gap-2">
          {key === 'summary' && (
            <button 
              onClick={() => onImproveSection('summary')}
              className="text-xs flex items-center gap-1 bg-indigo-50 text-indigo-600 px-3 py-1.5 rounded-full hover:bg-indigo-100 transition-colors"
            >
              <Sparkles size={14} /> AI Rewrites & Tips
            </button>
          )}
          {key === 'experience' && (
            <button onClick={addExperience} className="text-xs flex items-center gap-1 bg-slate-900 text-white px-3 py-1.5 rounded-full">
              <Plus size={14} /> Add Experience
            </button>
          )}
          {key === 'internships' && (
            <button onClick={addInternship} className="text-xs flex items-center gap-1 bg-slate-900 text-white px-3 py-1.5 rounded-full">
              <Plus size={14} /> Add Internship
            </button>
          )}
          {key === 'skills' && (
            <button 
              onClick={onSuggestKeywords}
              className="text-xs flex items-center gap-1 bg-indigo-600 text-white px-3 py-1.5 rounded-full hover:bg-indigo-700 transition-colors shadow-sm"
            >
              <Sparkles size={14} /> AI Keyword Suggestion
            </button>
          )}
        </div>
      </div>
    );

    switch (key) {
      case 'summary':
        return (
          <section key={key} className="bg-white p-6 rounded-xl shadow-sm border border-slate-200">
            {header}
            <textarea
              placeholder="Professional Summary"
              className="border p-3 rounded-lg w-full min-h-[120px] focus:ring-2 focus:ring-indigo-500 outline-none text-sm leading-relaxed"
              value={data.personalInfo.summary}
              onChange={(e) => updatePersonalInfo('summary', e.target.value)}
            />
          </section>
        );
      case 'experience':
        return (
          <section key={key} className="bg-white p-6 rounded-xl shadow-sm border border-slate-200">
            {header}
            <div className="space-y-6">
              {data.experience.map((exp) => (
                <div key={exp.id} className="p-4 border border-slate-100 rounded-xl bg-slate-50 relative group">
                  <button onClick={() => onChange({...data, experience: data.experience.filter(e => e.id !== exp.id)})} className="absolute -top-2 -right-2 bg-red-100 text-red-600 p-1.5 rounded-full opacity-0 group-hover:opacity-100 transition-opacity z-10"><Trash2 size={14} /></button>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
                    <input placeholder="Company" className="border p-2 rounded-lg text-sm" value={exp.company} onChange={(e) => onChange({...data, experience: data.experience.map(it => it.id === exp.id ? {...it, company: e.target.value} : it)})} />
                    <input placeholder="Role" className="border p-2 rounded-lg text-sm" value={exp.position} onChange={(e) => onChange({...data, experience: data.experience.map(it => it.id === exp.id ? {...it, position: e.target.value} : it)})} />
                    <input placeholder="Start" className="border p-2 rounded-lg text-sm" value={exp.startDate} onChange={(e) => onChange({...data, experience: data.experience.map(it => it.id === exp.id ? {...it, startDate: e.target.value} : it)})} />
                    <input placeholder="End" className="border p-2 rounded-lg text-sm" value={exp.endDate} onChange={(e) => onChange({...data, experience: data.experience.map(it => it.id === exp.id ? {...it, endDate: e.target.value} : it)})} />
                  </div>
                  <div className="space-y-2">
                    <div className="flex justify-between"><label className="text-xs font-bold text-slate-500">Achievements</label><button onClick={() => onGenerateBullets('experience', exp.id)} className="text-[10px] text-indigo-600 flex items-center gap-1"><Sparkles size={10} /> AI Generate</button></div>
                    {exp.description.map((b, bi) => (
                      <div key={bi} className="flex gap-2">
                        <input className="border p-2 rounded-lg flex-grow text-xs" value={b} onChange={(e) => {
                          const nb = [...exp.description]; nb[bi] = e.target.value;
                          onChange({...data, experience: data.experience.map(it => it.id === exp.id ? {...it, description: nb} : it)});
                        }} />
                        <button onClick={() => {
                           const nb = exp.description.filter((_, i) => i !== bi);
                           onChange({...data, experience: data.experience.map(it => it.id === exp.id ? {...it, description: nb} : it)});
                        }} className="text-slate-300 hover:text-red-500"><Trash2 size={14} /></button>
                      </div>
                    ))}
                    <button onClick={() => onChange({...data, experience: data.experience.map(it => it.id === exp.id ? {...it, description: [...it.description, '']} : it)})} className="text-[10px] text-slate-400 font-bold uppercase tracking-wider">+ Add Bullet</button>
                  </div>
                </div>
              ))}
            </div>
          </section>
        );
      case 'internships':
        return (
          <section key={key} className="bg-white p-6 rounded-xl shadow-sm border border-slate-200">
            {header}
            <div className="space-y-6">
              {data.internships.map((int) => (
                <div key={int.id} className="p-4 border border-slate-100 rounded-xl bg-slate-50 relative group">
                  <button onClick={() => removeInternship(int.id)} className="absolute -top-2 -right-2 bg-red-100 text-red-600 p-1.5 rounded-full opacity-0 group-hover:opacity-100 transition-opacity z-10"><Trash2 size={14} /></button>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
                    <input placeholder="Organization" className="border p-2 rounded-lg text-sm" value={int.organization} onChange={(e) => updateInternship(int.id, 'organization', e.target.value)} />
                    <input placeholder="Role" className="border p-2 rounded-lg text-sm" value={int.role} onChange={(e) => updateInternship(int.id, 'role', e.target.value)} />
                    <input placeholder="Start" className="border p-2 rounded-lg text-sm" value={int.startDate} onChange={(e) => updateInternship(int.id, 'startDate', e.target.value)} />
                    <input placeholder="End" className="border p-2 rounded-lg text-sm" value={int.endDate} onChange={(e) => updateInternship(int.id, 'endDate', e.target.value)} />
                  </div>
                  <div className="space-y-2">
                    <div className="flex justify-between"><label className="text-xs font-bold text-slate-500">Key Learnings & Achievements</label><button onClick={() => onGenerateBullets('internships', int.id)} className="text-[10px] text-indigo-600 flex items-center gap-1"><Sparkles size={10} /> AI Generate</button></div>
                    {int.description.map((b, bi) => (
                      <div key={bi} className="flex gap-2">
                        <input className="border p-2 rounded-lg flex-grow text-xs" value={b} onChange={(e) => {
                          const nb = [...int.description]; nb[bi] = e.target.value;
                          updateInternship(int.id, 'description', nb);
                        }} />
                        <button onClick={() => {
                          const nb = int.description.filter((_, i) => i !== bi);
                          updateInternship(int.id, 'description', nb);
                        }} className="text-slate-300 hover:text-red-500"><Trash2 size={14} /></button>
                      </div>
                    ))}
                    <button onClick={() => updateInternship(int.id, 'description', [...int.description, ''])} className="text-[10px] text-slate-400 font-bold uppercase tracking-wider">+ Add Bullet</button>
                  </div>
                </div>
              ))}
              {data.internships.length === 0 && <p className="text-center text-slate-400 py-4 text-sm border-2 border-dashed rounded-xl border-slate-100">Click "Add Internship" to show your early career history</p>}
            </div>
          </section>
        );
      case 'skills':
        return (
          <section key={key} className="bg-white p-6 rounded-xl shadow-sm border border-slate-200">
            {header}
            <div className="space-y-4">
              <div className="relative group">
                <input
                  type="text"
                  placeholder="Type a skill and press Enter (e.g. React, Python)"
                  className="w-full border-2 border-slate-100 p-4 rounded-xl text-sm focus:border-indigo-500 focus:ring-0 outline-none transition-all pl-11"
                  value={skillInput}
                  onChange={(e) => setSkillInput(e.target.value)}
                  onKeyDown={handleAddSkill}
                />
                <Tag className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-300" size={18} />
                <button 
                  onClick={() => handleAddSkill()}
                  className="absolute right-4 top-1/2 -translate-y-1/2 bg-indigo-50 text-indigo-600 px-3 py-1 rounded-lg text-xs font-bold hover:bg-indigo-600 hover:text-white transition-all"
                >
                  Add
                </button>
              </div>

              <div className="flex flex-wrap gap-2 min-h-[40px] p-2 bg-slate-50/50 rounded-xl border border-dashed border-slate-200">
                {data.skills.map((s, i) => (
                  <div key={i} className="flex items-center gap-2 bg-white border border-slate-200 pl-3 pr-2 py-1.5 rounded-lg text-xs font-bold text-slate-700 shadow-sm animate-in zoom-in duration-200">
                    {s}
                    <button 
                      onClick={() => removeSkill(i)} 
                      className="text-slate-300 hover:text-red-500 transition-colors"
                    >
                      <X size={14} />
                    </button>
                  </div>
                ))}
                {data.skills.length === 0 && (
                  <p className="text-slate-400 text-xs italic px-2 py-1">No skills added yet. Use the AI Suggester to find relevant keywords!</p>
                )}
              </div>

              <div className="pt-2 flex justify-center">
                <button 
                  onClick={onSuggestKeywords}
                  className="flex items-center gap-2 text-[10px] font-black uppercase tracking-widest text-indigo-600 bg-indigo-50 px-6 py-2.5 rounded-full hover:bg-indigo-100 transition-all border border-indigo-100"
                >
                  <Sparkles size={14} /> Analyze JD & Suggest Keywords
                </button>
              </div>
            </div>
          </section>
        );
      case 'education':
        return (
          <section key={key} className="bg-white p-6 rounded-xl shadow-sm border border-slate-200">
            {header}
            <div className="space-y-4">
              {data.education.map((edu) => (
                <div key={edu.id} className="p-4 bg-slate-50/50 border border-slate-100 rounded-xl relative group">
                  <button onClick={() => onChange({...data, education: data.education.filter(e => e.id !== edu.id)})} className="absolute top-2 right-2 text-slate-300 hover:text-red-500 opacity-0 group-hover:opacity-100 transition-opacity"><Trash2 size={16} /></button>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                    <input placeholder="School" className="border p-2 rounded-lg text-sm" value={edu.school} onChange={(e) => onChange({...data, education: data.education.map(it => it.id === edu.id ? {...it, school: e.target.value} : it)})} />
                    <input placeholder="Degree" className="border p-2 rounded-lg text-sm" value={edu.degree} onChange={(e) => onChange({...data, education: data.education.map(it => it.id === edu.id ? {...it, degree: e.target.value} : it)})} />
                  </div>
                </div>
              ))}
            </div>
          </section>
        );
      default: return null;
    }
  };

  return (
    <div className="space-y-8 pb-20">
      <section className="bg-white p-6 rounded-xl shadow-sm border border-slate-200">
        <h2 className="text-xl font-bold text-slate-800 mb-4">Basic Info</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <input placeholder="Full Name" className="border p-2.5 rounded-lg w-full text-sm" value={data.personalInfo.fullName} onChange={(e) => updatePersonalInfo('fullName', e.target.value)} />
          <input placeholder="Email" className="border p-2.5 rounded-lg w-full text-sm" value={data.personalInfo.email} onChange={(e) => updatePersonalInfo('email', e.target.value)} />
          <input placeholder="Location" className="border p-2.5 rounded-lg w-full text-sm" value={data.personalInfo.location} onChange={(e) => updatePersonalInfo('location', e.target.value)} />
          <input placeholder="Phone" className="border p-2.5 rounded-lg w-full text-sm" value={data.personalInfo.phone} onChange={(e) => updatePersonalInfo('phone', e.target.value)} />
          <input placeholder="LinkedIn / URL" className="border p-2.5 rounded-lg w-full md:col-span-2 text-sm" value={data.personalInfo.website} onChange={(e) => updatePersonalInfo('website', e.target.value)} />
        </div>
      </section>
      {sectionOrder.map((k, i) => renderSection(k, i))}
    </div>
  );
};

export default Editor;
