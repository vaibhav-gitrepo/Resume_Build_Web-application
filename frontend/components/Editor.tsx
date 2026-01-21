
import React, { useState } from 'react';
import { ResumeData, Experience, SectionKey, Internship } from '@/types';
// eslint-disable-next-line @typescript-eslint/no-unused-vars
import { Plus, Trash2, Sparkles, ChevronUp, ChevronDown, X, Tag, ExternalLink } from 'lucide-react';

interface EditorProps {
  data: ResumeData;
  sectionOrder: SectionKey[];
  onChange: (newData: ResumeData) => void;
  onMoveSection: (index: number, direction: 'up' | 'down') => void;
  onGenerateBullets: (sectionType: 'experience' | 'internships', id: string) => void;
  onImproveSection: (section: SectionKey) => void;
  onSuggestKeywords: () => void;
  onImproveProject: (projectId: string) => void;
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
  onImproveProject}) => {
  const [skillInput, setSkillInput] = useState('');

  const updatePersonalInfo = (field: keyof typeof data.personalInfo, value: string) => {
    onChange({
      ...data,
      personalInfo: { ...data.personalInfo, [field]: value }
    });
  };

  const addItem = (key: 'experience' | 'internships' | 'education' | 'projects') => {
    let newItem: any;
    const id = Math.random().toString(36).substr(2, 9);
    
    if (key === 'experience') newItem = { id, company: '', position: '', location: '', startDate: '', endDate: '', description: [''] };
    else if (key === 'internships') newItem = { id, organization: '', role: '', location: '', startDate: '', endDate: '', description: [''] };
    else if (key === 'education') newItem = { id, school: '', degree: '', location: '', graduationDate: '' };
    else if (key === 'projects') newItem = { id, name: '', link: '', description: '' };

    onChange({ ...data, [key]: [...(data[key] as any), newItem] });
  };

  const handleAddSkill = (e?: React.KeyboardEvent) => {
    if (e && e.key !== 'Enter') return;
    if (e) e.preventDefault();
    const trimmed = skillInput.trim();
    if (trimmed && !data.skills.includes(trimmed)) {
      onChange({ ...data, skills: [...data.skills, trimmed] });
      setSkillInput('');
    }
  };

  const renderSection = (key: SectionKey, index: number) => {
    const header = (
      <div className="flex items-center justify-between mb-4 border-b border-slate-100 pb-2">
        <div className="flex items-center gap-3">
          <div className="flex flex-col gap-0.5">
            <button disabled={index === 0} onClick={() => onMoveSection(index, 'up')} className="text-slate-400 hover:text-indigo-600 disabled:opacity-20"><ChevronUp size={16} /></button>
            <button disabled={index === sectionOrder.length - 1} onClick={() => onMoveSection(index, 'down')} className="text-slate-400 hover:text-indigo-600 disabled:opacity-20"><ChevronDown size={16} /></button>
          </div>
          <h2 className="text-xl font-bold text-slate-800 capitalize">{key}</h2>
        </div>
        <div className="flex gap-2">
          {key === 'summary' && (
            <button onClick={() => onImproveSection('summary')} className="text-xs flex items-center gap-1 bg-indigo-50 text-indigo-600 px-3 py-1.5 rounded-full hover:bg-indigo-100 transition-colors"><Sparkles size={14} /> AI Rewrites</button>
          )}
          {(key === 'experience' || key === 'internships' || key === 'education' || key === 'projects') && (
            <button onClick={() => addItem(key as any)} className="text-xs flex items-center gap-1 bg-slate-900 text-white px-3 py-1.5 rounded-full hover-lift transition-all duration-300 animate-bounce-in"><Plus size={14} /> Add {key.slice(0, -1)}</button>
          )}
          {key === 'skills' && (
            <button onClick={onSuggestKeywords} className="text-xs flex items-center gap-1 bg-indigo-600 text-white px-3 py-1.5 rounded-full hover:bg-indigo-700 transition-colors"><Sparkles size={14} /> Suggest Skills</button>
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
              placeholder="Write a brief professional summary..."
              className="border p-3 rounded-lg w-full min-h-[120px] focus:ring-2 focus:ring-indigo-500 outline-none text-base leading-relaxed"
              value={data.personalInfo.summary}
              onChange={(e) => updatePersonalInfo('summary', e.target.value)}
            />
          </section>
        );
      case 'experience':
      case 'internships':
        const items = data[key] as (Experience | Internship)[];
        return (
          <section key={key} className="bg-white p-6 rounded-xl shadow-sm border border-slate-200">
            {header}
            <div className="space-y-6">
              {items.map((item) => (
                <div key={item.id} className="p-4 border border-slate-100 rounded-xl bg-slate-50 relative group">
                  <button onClick={() => onChange({...data, [key]: items.filter(i => i.id !== item.id)})} className="absolute -top-2 -right-2 bg-red-100 text-red-600 p-1.5 rounded-full opacity-0 group-hover:opacity-100 transition-opacity z-10"><Trash2 size={14} /></button>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
                    <input placeholder={key === 'experience' ? "Company" : "Organization"} className="border p-2 rounded-lg text-sm" value={(item as any).company || (item as any).organization} onChange={(e) => onChange({...data, [key]: items.map(it => it.id === item.id ? {...it, [key === 'experience' ? 'company' : 'organization']: e.target.value} : it)})} />
                    <input placeholder="Role" className="border p-2 rounded-lg text-sm" value={(item as any).position || (item as any).role} onChange={(e) => onChange({...data, [key]: items.map(it => it.id === item.id ? {...it, [key === 'experience' ? 'position' : 'role']: e.target.value} : it)})} />
                    <input placeholder="Start Date" className="border p-2 rounded-lg text-sm" value={item.startDate} onChange={(e) => onChange({...data, [key]: items.map(it => it.id === item.id ? {...it, startDate: e.target.value} : it)})} />
                    <input placeholder="End Date (or 'Present')" className="border p-2 rounded-lg text-sm" value={item.endDate} onChange={(e) => onChange({...data, [key]: items.map(it => it.id === item.id ? {...it, endDate: e.target.value} : it)})} />
                  </div>
                  <div className="space-y-2">
                    <div className="flex justify-between items-center"><label className="text-[10px] font-black uppercase text-slate-400">Achievements</label><button onClick={() => onGenerateBullets(key as any, item.id)} className="text-[10px] text-indigo-600 flex items-center gap-1 font-bold"><Sparkles size={10} /> AI Tailor</button></div>
                    {item.description.map((b, bi) => (
                      <div key={bi} className="flex gap-2">
                        <input className="border p-2 rounded-lg flex-grow text-sm" value={b} onChange={(e) => {
                          const nb = [...item.description]; nb[bi] = e.target.value;
                          onChange({...data, [key]: items.map(it => it.id === item.id ? {...it, description: nb} : it)});
                        }} />
                        <button onClick={() => {
                           const nb = item.description.filter((_, i) => i !== bi);
                           onChange({...data, [key]: items.map(it => it.id === item.id ? {...it, description: nb} : it)});
                        }} className="text-slate-300 hover:text-red-500"><Trash2 size={12} /></button>
                      </div>
                    ))}
                    <button onClick={() => onChange({...data, [key]: items.map(it => it.id === item.id ? {...it, description: [...it.description, '']} : it)})} className="text-[10px] text-slate-400 font-black uppercase tracking-widest">+ Add Bullet</button>
                  </div>
                </div>
              ))}
            </div>
          </section>
        );
      case 'projects':
        return (
          <section key={key} className="bg-white p-6 rounded-xl shadow-sm border border-slate-200">
            {header}
            <div className="space-y-4">
              {data.projects.map((proj) => (
                <div key={proj.id} className="p-4 border border-slate-100 rounded-xl bg-slate-50 relative group">
                  <button onClick={() => onChange({...data, projects: data.projects.filter(p => p.id !== proj.id)})} className="absolute -top-2 -right-2 bg-red-100 text-red-600 p-1.5 rounded-full opacity-0 group-hover:opacity-100 transition-opacity z-10"><Trash2 size={14} /></button>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-3">
                    <input placeholder="Project Name" className="border p-2 rounded-lg text-sm font-bold" value={proj.name} onChange={(e) => onChange({...data, projects: data.projects.map(p => p.id === proj.id ? {...p, name: e.target.value} : p)})} />
                    <div className="relative">
                      <input placeholder="Link (GitHub/Live)" className="border p-2 pl-8 rounded-lg text-sm w-full" value={proj.link} onChange={(e) => onChange({...data, projects: data.projects.map(p => p.id === proj.id ? {...p, link: e.target.value} : p)})} />
                      <ExternalLink size={14} className="absolute left-2.5 top-1/2 -translate-y-1/2 text-slate-300" />
                    </div>
                  </div>
                  <div className="space-y-1">
                    <div className="flex justify-between items-center"><label className="text-[10px] font-black uppercase text-slate-400">Description</label><button onClick={() => onImproveProject(proj.id)} className="text-[10px] text-indigo-600 flex items-center gap-1 font-bold"><Sparkles size={10} /> AI Improve</button></div>
                    <textarea 
                      placeholder="Describe your project, technologies used, and your contribution..." 
                      className="w-full border p-2 rounded-lg text-xs min-h-[60px]" 
                      value={proj.description} 
                      onChange={(e) => onChange({...data, projects: data.projects.map(p => p.id === proj.id ? {...p, description: e.target.value} : p)})}
                    />
                  </div>
                </div>
              ))}
            </div>
          </section>
        );
      case 'skills':
        return (
          <section key={key} className="bg-white p-6 rounded-xl shadow-sm border border-slate-200">
            {header}
            <div className="space-y-4">
              <div className="relative">
                <input type="text" placeholder="Add a skill..." className="w-full border-2 border-slate-100 p-3 rounded-xl text-sm outline-none focus:border-indigo-500 transition-all" value={skillInput} onChange={(e) => setSkillInput(e.target.value)} onKeyDown={handleAddSkill} />
                <Tag className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-300" size={16} />
                <button onClick={() => handleAddSkill()} className="absolute right-2 top-1/2 -translate-y-1/2 bg-indigo-50 text-indigo-600 px-3 py-1 rounded-lg text-xs font-bold hover:bg-indigo-600 hover:text-white">Add</button>
              </div>
              <div className="flex flex-wrap gap-2 min-h-[40px]">
                {data.skills.map((s, i) => (
                  <div key={i} className="flex items-center gap-2 bg-slate-50 border border-slate-200 px-3 py-1 rounded-lg text-xs font-bold text-slate-700">
                    {s}
                    <button onClick={() => onChange({...data, skills: data.skills.filter((_, idx) => idx !== i)})} className="text-slate-300 hover:text-red-500"><X size={12} /></button>
                  </div>
                ))}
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
                    <input placeholder="Institution" className="border p-2 rounded-lg text-sm" value={edu.school} onChange={(e) => onChange({...data, education: data.education.map(it => it.id === edu.id ? {...it, school: e.target.value} : it)})} />
                    <input placeholder="Degree" className="border p-2 rounded-lg text-sm" value={edu.degree} onChange={(e) => onChange({...data, education: data.education.map(it => it.id === edu.id ? {...it, degree: e.target.value} : it)})} />
                    <input placeholder="Location" className="border p-2 rounded-lg text-sm" value={edu.location} onChange={(e) => onChange({...data, education: data.education.map(it => it.id === edu.id ? {...it, location: e.target.value} : it)})} />
                    <input placeholder="Graduation Date" className="border p-2 rounded-lg text-sm" value={edu.graduationDate} onChange={(e) => onChange({...data, education: data.education.map(it => it.id === edu.id ? {...it, graduationDate: e.target.value} : it)})} />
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
    <div className="space-y-8 pb-20 animate-fade-in-up">
      <section className="bg-white p-6 rounded-xl shadow-sm border border-slate-200 hover-lift transition-all duration-300">
        <h2 className="text-xl font-bold text-slate-800 mb-4 font-display">Core Identification</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <input placeholder="Full Name" className="border-2 border-slate-200 p-3 rounded-xl w-full text-sm focus-ring hover:border-indigo-300 transition-all duration-200" value={data.personalInfo.fullName} onChange={(e) => updatePersonalInfo('fullName', e.target.value)} />
          <input placeholder="Email" className="border-2 border-slate-200 p-3 rounded-xl w-full text-sm focus-ring hover:border-indigo-300 transition-all duration-200" value={data.personalInfo.email} onChange={(e) => updatePersonalInfo('email', e.target.value)} />
          <input placeholder="Location" className="border-2 border-slate-200 p-3 rounded-xl w-full text-sm focus-ring hover:border-indigo-300 transition-all duration-200" value={data.personalInfo.location} onChange={(e) => updatePersonalInfo('location', e.target.value)} />
          <input placeholder="Phone" className="border-2 border-slate-200 p-3 rounded-xl w-full text-sm focus-ring hover:border-indigo-300 transition-all duration-200" value={data.personalInfo.phone} onChange={(e) => updatePersonalInfo('phone', e.target.value)} />
          <input placeholder="Personal Website / Portfolio / LinkedIn" className="border-2 border-slate-200 p-3 rounded-xl w-full md:col-span-2 text-sm focus-ring hover:border-indigo-300 transition-all duration-200" value={data.personalInfo.website} onChange={(e) => updatePersonalInfo('website', e.target.value)} />
        </div>
      </section>
      {sectionOrder.map((k, i) => renderSection(k, i))}
    </div>
  );
};

export default Editor;
