
import React from 'react';
import { ResumeData, TemplateType } from '../types';
import { Mail, Phone, MapPin, Globe } from 'lucide-react';

interface PreviewProps {
  data: ResumeData;
  template: TemplateType;
}

const Preview: React.FC<PreviewProps> = ({ data, template }) => {
  const { personalInfo, experience, internships, education, skills } = data;

  const SectionTitle = ({ title, border = true }: { title: string, border?: boolean }) => (
    <h2 className={`text-sm font-bold uppercase tracking-wider ${border ? 'border-b pb-1' : ''} mb-3`}>{title}</h2>
  );

  const renderInterships = () => (
    internships.length > 0 && (
      <section className="mb-6">
        <SectionTitle title="Internships" border={template !== 'minimal'} />
        <div className="space-y-4">
          {internships.map((int) => (
            <div key={int.id}>
              <div className="flex justify-between items-baseline font-bold text-sm">
                <span>{int.role}</span>
                <span className="font-normal text-slate-500 italic">{int.startDate} – {int.endDate}</span>
              </div>
              <div className="text-sm text-slate-600 mb-1">{int.organization}</div>
              <ul className="list-disc list-inside text-xs space-y-1 pl-1 text-slate-700">
                {int.description.map((b, i) => b && <li key={i}>{b}</li>)}
              </ul>
            </div>
          ))}
        </div>
      </section>
    )
  );

  const renderClassic = () => (
    <div id="resume-content" className="p-10 bg-white min-h-[1056px] text-slate-800 leading-relaxed max-w-[816px] mx-auto">
      <header className="text-center border-b-2 border-slate-900 pb-4 mb-6">
        <h1 className="text-3xl font-bold uppercase tracking-tighter text-slate-900 mb-2">{personalInfo.fullName}</h1>
        <div className="flex justify-center gap-4 text-xs font-medium text-slate-500">
          <span>{personalInfo.email}</span>
          <span>• {personalInfo.phone}</span>
          <span>• {personalInfo.location}</span>
        </div>
      </header>
      <section className="mb-6"><SectionTitle title="Summary" /><p className="text-sm text-justify">{personalInfo.summary}</p></section>
      <section className="mb-6"><SectionTitle title="Work Experience" /><div className="space-y-4">{experience.map(exp => (
        <div key={exp.id}>
          <div className="flex justify-between items-baseline font-bold text-sm"><span>{exp.company}</span><span className="font-normal">{exp.startDate} – {exp.endDate}</span></div>
          <div className="italic text-xs text-slate-500 mb-1">{exp.position}</div>
          <ul className="list-disc list-inside text-xs space-y-1">{exp.description.map((b, i) => b && <li key={i}>{b}</li>)}</ul>
        </div>
      ))}</div></section>
      {renderInterships()}
      <section className="mb-6"><SectionTitle title="Skills" /><p className="text-sm">{skills.join(' • ')}</p></section>
      <section><SectionTitle title="Education" />{education.map(edu => (
        <div key={edu.id} className="flex justify-between text-sm"><span><strong>{edu.school}</strong>, {edu.degree}</span><span>{edu.graduationDate}</span></div>
      ))}</section>
    </div>
  );

  const renderMinimal = () => (
    <div id="resume-content" className="p-12 bg-white min-h-[1056px] text-slate-700 max-w-[816px] mx-auto font-light">
      <header className="mb-10">
        <h1 className="text-4xl font-extralight text-slate-900 mb-3">{personalInfo.fullName}</h1>
        <div className="flex flex-wrap gap-4 text-xs text-slate-400">
          <span className="flex items-center gap-1"><Mail size={12} /> {personalInfo.email}</span>
          <span className="flex items-center gap-1"><MapPin size={12} /> {personalInfo.location}</span>
          <span className="flex items-center gap-1"><Globe size={12} /> {personalInfo.website}</span>
        </div>
      </header>
      <section className="mb-8"><p className="text-sm italic leading-relaxed text-slate-500">"{personalInfo.summary}"</p></section>
      <section className="mb-8">
        <SectionTitle title="Background" border={false} />
        <div className="space-y-6">
          {experience.map(exp => (
            <div key={exp.id} className="border-l border-slate-100 pl-4">
              <h3 className="font-bold text-slate-900 text-sm">{exp.position}</h3>
              <div className="text-xs text-slate-400 mb-2">{exp.company} | {exp.startDate} – {exp.endDate}</div>
              <ul className="space-y-1 text-xs">{exp.description.map((b, i) => b && <li key={i}>– {b}</li>)}</ul>
            </div>
          ))}
        </div>
      </section>
      {renderInterships()}
      <section className="mb-8"><SectionTitle title="Skills" border={false} /><div className="flex flex-wrap gap-x-4 gap-y-1 text-xs">{skills.map((s, i) => <span key={i}>{s}</span>)}</div></section>
    </div>
  );

  const renderExecutive = () => (
    <div id="resume-content" className="p-10 bg-white min-h-[1056px] text-slate-800 max-w-[816px] mx-auto border-[12px] border-slate-50 shadow-inner">
      <header className="border-b-4 border-slate-800 pb-6 mb-8 flex justify-between items-end">
        <div>
           <h1 className="text-4xl font-black text-slate-900 leading-tight">{personalInfo.fullName.split(' ')[0]}<br/>{personalInfo.fullName.split(' ').slice(1).join(' ')}</h1>
        </div>
        <div className="text-right text-xs space-y-1 font-bold">
          <div>{personalInfo.email}</div>
          <div>{personalInfo.phone}</div>
          <div className="text-amber-700">{personalInfo.location}</div>
        </div>
      </header>
      <div className="grid grid-cols-12 gap-8">
        <div className="col-span-8 space-y-8">
           <section>
             <h2 className="text-lg font-black uppercase text-slate-900 border-b-2 border-slate-100 mb-4">Professional Profile</h2>
             <p className="text-sm leading-relaxed">{personalInfo.summary}</p>
           </section>
           <section>
             <h2 className="text-lg font-black uppercase text-slate-900 border-b-2 border-slate-100 mb-4">Core Experience</h2>
             <div className="space-y-6">
                {experience.map(exp => (
                  <div key={exp.id}>
                    <div className="flex justify-between items-center mb-1"><h3 className="font-bold text-slate-900">{exp.position}</h3><span className="text-xs font-black text-amber-800">{exp.startDate} – {exp.endDate}</span></div>
                    <div className="text-xs font-bold uppercase text-slate-400 mb-3">{exp.company}</div>
                    <ul className="space-y-2 text-xs">{exp.description.map((b, i) => b && <li key={i} className="flex gap-2"><span className="text-amber-700">▶</span>{b}</li>)}</ul>
                  </div>
                ))}
             </div>
           </section>
           {renderInterships()}
        </div>
        <div className="col-span-4 space-y-8">
           <section>
             <h2 className="text-sm font-black uppercase text-slate-400 tracking-widest mb-4">Expertise</h2>
             <div className="space-y-2">
               {skills.map((s, i) => <div key={i} className="text-xs font-bold border-r-4 border-amber-600 pr-3 text-right">{s}</div>)}
             </div>
           </section>
           <section>
             <h2 className="text-sm font-black uppercase text-slate-400 tracking-widest mb-4">Academics</h2>
             {education.map(edu => (
               <div key={edu.id} className="mb-4">
                 <div className="text-xs font-bold text-slate-900">{edu.degree}</div>
                 <div className="text-[10px] text-slate-500">{edu.school}</div>
               </div>
             ))}
           </section>
        </div>
      </div>
    </div>
  );

  const renderModern = () => (
    <div id="resume-content" className="flex bg-white min-h-[1056px] max-w-[816px] mx-auto overflow-hidden">
      <aside className="w-1/3 bg-slate-900 text-slate-200 p-8">
        <div className="mb-8"><h1 className="text-2xl font-bold text-white mb-2">{personalInfo.fullName}</h1><p className="text-indigo-400 text-xs tracking-widest uppercase">{experience[0]?.position}</p></div>
        <div className="space-y-6">
           <section><h2 className="text-xs font-bold uppercase text-indigo-400 mb-3">Contact</h2><div className="space-y-2 text-[10px]"><div className="flex items-center gap-2"><Mail size={10}/>{personalInfo.email}</div><div className="flex items-center gap-2"><Phone size={10}/>{personalInfo.phone}</div></div></section>
           <section><h2 className="text-xs font-bold uppercase text-indigo-400 mb-3">Technical Skills</h2><div className="flex flex-wrap gap-1">{skills.map((s, i) => <span key={i} className="bg-slate-800 px-2 py-0.5 rounded text-[10px]">{s}</span>)}</div></section>
           <section><h2 className="text-xs font-bold uppercase text-indigo-400 mb-3">Education</h2>{education.map(edu => <div key={edu.id} className="mb-2"><div className="text-[10px] font-bold text-white">{edu.degree}</div><div className="text-[9px] text-slate-400">{edu.school}</div></div>)}</section>
        </div>
      </aside>
      <main className="w-2/3 p-10 text-slate-800">
        <section className="mb-8"><SectionTitle title="About Me" /><p className="text-sm text-slate-600">{personalInfo.summary}</p></section>
        <section className="mb-8"><SectionTitle title="Career History" /><div className="space-y-6">{experience.map(exp => (
          <div key={exp.id}><div className="flex justify-between mb-1"><h3 className="font-bold text-slate-900">{exp.position}</h3><span className="text-xs text-indigo-600">{exp.startDate} - {exp.endDate}</span></div><div className="text-[10px] font-bold text-slate-400 uppercase mb-2">{exp.company}</div><ul className="space-y-1 text-xs text-slate-600">{exp.description.map((b, i) => b && <li key={i}>• {b}</li>)}</ul></div>
        ))}</div></section>
        {renderInterships()}
      </main>
    </div>
  );

  return (
    <div className="sticky top-8">
      <div className="resume-preview transition-all duration-300">
        {template === 'classic' && renderClassic()}
        {template === 'modern' && renderModern()}
        {template === 'minimal' && renderMinimal()}
        {template === 'executive' && renderExecutive()}
      </div>
    </div>
  );
};

export default Preview;
