
import React from 'react';
import { ResumeData, TemplateType } from '@/types';
import { Mail, Phone, MapPin, Globe, Download } from 'lucide-react';
import html2pdf from 'html2pdf.js';
import { Document, Packer, Paragraph, TextRun, HeadingLevel } from 'docx';

interface PreviewProps {
  data: ResumeData;
  template: TemplateType;
}

const Preview: React.FC<PreviewProps> = ({ data, template }) => {
  const { personalInfo, experience, internships, education, skills, projects } = data;

  const downloadPDF = () => {
    const element = document.getElementById('resume-content');
    if (element) {
      const opt = {
        margin: 0,
        filename: `${personalInfo.fullName.replace(/\s+/g, '_')}_resume.pdf`,
        image: { type: 'jpeg' as const, quality: 0.98 },
        html2canvas: { scale: 2 },
        jsPDF: { unit: 'in' as const, format: 'letter' as const, orientation: 'portrait' as const }
      };
      html2pdf().set(opt).from(element).save();
    }
  };

  const downloadDOC = () => {
    const doc = new Document({
      sections: [{
        properties: {},
        children: [
          new Paragraph({
            children: [
              new TextRun({
                text: personalInfo.fullName,
                bold: true,
                size: 32
              })
            ],
            heading: HeadingLevel.TITLE
          }),
          new Paragraph({
            children: [
              new TextRun({
                text: `${personalInfo.email} | ${personalInfo.phone} | ${personalInfo.location}`,
                size: 20
              })
            ]
          }),
          new Paragraph({
            children: [
              new TextRun({
                text: personalInfo.summary,
                size: 20
              })
            ],
            spacing: { after: 200 }
          }),
          new Paragraph({
            children: [
              new TextRun({
                text: 'Experience',
                bold: true,
                size: 24
              })
            ],
            heading: HeadingLevel.HEADING_1
          }),
          ...experience.flatMap(exp => [
            new Paragraph({
              children: [
                new TextRun({
                  text: `${exp.position} at ${exp.company}`,
                  bold: true,
                  size: 22
                })
              ]
            }),
            new Paragraph({
              children: [
                new TextRun({
                  text: `${exp.startDate} - ${exp.endDate}`,
                  size: 20
                })
              ]
            }),
            ...exp.description.map(desc => new Paragraph({
              children: [
                new TextRun({
                  text: `• ${desc}`,
                  size: 20
                })
              ]
            }))
          ]),
          new Paragraph({
            children: [
              new TextRun({
                text: 'Skills',
                bold: true,
                size: 24
              })
            ],
            heading: HeadingLevel.HEADING_1
          }),
          new Paragraph({
            children: [
              new TextRun({
                text: skills.join(', '),
                size: 20
              })
            ]
          }),
          new Paragraph({
            children: [
              new TextRun({
                text: 'Education',
                bold: true,
                size: 24
              })
            ],
            heading: HeadingLevel.HEADING_1
          }),
          ...education.map(edu => new Paragraph({
            children: [
              new TextRun({
                text: `${edu.degree} from ${edu.school} (${edu.graduationDate})`,
                size: 20
              })
            ]
          }))
        ]
      }]
    });

    Packer.toBlob(doc).then(blob => {
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `${personalInfo.fullName.replace(/\s+/g, '_')}_resume.doc`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      window.URL.revokeObjectURL(url);
    });
  };

  const downloadDOCX = () => {
    const doc = new Document({
      sections: [{
        properties: {},
        children: [
          new Paragraph({
            children: [
              new TextRun({
                text: personalInfo.fullName,
                bold: true,
                size: 32
              })
            ],
            heading: HeadingLevel.TITLE
          }),
          new Paragraph({
            children: [
              new TextRun({
                text: `${personalInfo.email} | ${personalInfo.phone} | ${personalInfo.location}`,
                size: 20
              })
            ]
          }),
          new Paragraph({
            children: [
              new TextRun({
                text: personalInfo.summary,
                size: 20
              })
            ],
            spacing: { after: 200 }
          }),
          new Paragraph({
            children: [
              new TextRun({
                text: 'Experience',
                bold: true,
                size: 24
              })
            ],
            heading: HeadingLevel.HEADING_1
          }),
          ...experience.flatMap(exp => [
            new Paragraph({
              children: [
                new TextRun({
                  text: `${exp.position} at ${exp.company}`,
                  bold: true,
                  size: 22
                })
              ]
            }),
            new Paragraph({
              children: [
                new TextRun({
                  text: `${exp.startDate} - ${exp.endDate}`,
                  size: 20
                })
              ]
            }),
            ...exp.description.map(desc => new Paragraph({
              children: [
                new TextRun({
                  text: `• ${desc}`,
                  size: 20
                })
              ]
            }))
          ]),
          new Paragraph({
            children: [
              new TextRun({
                text: 'Skills',
                bold: true,
                size: 24
              })
            ],
            heading: HeadingLevel.HEADING_1
          }),
          new Paragraph({
            children: [
              new TextRun({
                text: skills.join(', '),
                size: 20
              })
            ]
          }),
          new Paragraph({
            children: [
              new TextRun({
                text: 'Education',
                bold: true,
                size: 24
              })
            ],
            heading: HeadingLevel.HEADING_1
          }),
          ...education.map(edu => new Paragraph({
            children: [
              new TextRun({
                text: `${edu.degree} from ${edu.school} (${edu.graduationDate})`,
                size: 20
              })
            ]
          }))
        ]
      }]
    });

    Packer.toBlob(doc).then(blob => {
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `${personalInfo.fullName.replace(/\s+/g, '_')}_resume.docx`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      window.URL.revokeObjectURL(url);
    });
  };

  const SectionTitle = ({ title, border = true }: { title: string, border?: boolean }) => (
    <h2 className={`text-sm font-bold uppercase tracking-wider ${border ? 'border-b pb-1' : ''} mb-3`}>{title}</h2>
  );

  const renderInternships = (style: 'standard' | 'minimal' | 'modern' | 'executive') => (
    internships.length > 0 && (
      <section className="mb-6">
        <SectionTitle title="Internships" border={style !== 'minimal'} />
        <div className="space-y-4">
          {internships.map((int) => (
            <div key={int.id}>
              <div className="flex justify-between items-baseline font-bold text-sm">
                <span>{int.role}</span>
                <span className="font-normal text-slate-500 italic text-[10px]">{int.startDate} – {int.endDate}</span>
              </div>
              <div className="text-[11px] text-slate-600 mb-1">{int.organization}</div>
              <ul className={`${style === 'executive' ? 'space-y-1' : 'list-disc list-inside space-y-1'} text-[11px] text-slate-700`}>
                {int.description.map((b, i) => b && <li key={i}>{style === 'executive' ? '• ' : ''}{b}</li>)}
              </ul>
            </div>
          ))}
        </div>
      </section>
    )
  );

  const renderProjects = (style: 'standard' | 'minimal' | 'modern' | 'executive') => (
    projects.length > 0 && (
      <section className="mb-6">
        <SectionTitle title="Key Projects" border={style !== 'minimal'} />
        <div className="space-y-3">
          {projects.map((proj) => (
            <div key={proj.id}>
              <div className="flex justify-between items-center mb-0.5">
                <span className="font-bold text-sm">{proj.name}</span>
                {proj.link && <span className="text-[9px] text-indigo-600 flex items-center gap-1">{proj.link}</span>}
              </div>
              <p className="text-[11px] text-slate-700 italic leading-relaxed">{proj.description}</p>
            </div>
          ))}
        </div>
      </section>
    )
  );

  const renderClassic = () => (
    <div id="resume-content" className="p-10 bg-white min-h-[1056px] text-slate-800 leading-relaxed max-w-[816px] mx-auto border shadow-sm">
      <header className="text-center border-b-2 border-slate-900 pb-4 mb-6">
        <h1 className="text-3xl font-black uppercase tracking-tighter text-slate-900 mb-1">{personalInfo.fullName}</h1>
        <div className="flex justify-center gap-4 text-[10px] font-bold text-slate-500 uppercase tracking-wide">
          <span>{personalInfo.email}</span>
          <span>• {personalInfo.phone}</span>
          <span>• {personalInfo.location}</span>
        </div>
      </header>
      <section className="mb-6"><SectionTitle title="Summary" /><p className="text-[11px] text-justify leading-relaxed">{personalInfo.summary}</p></section>
      <section className="mb-6"><SectionTitle title="Experience" /><div className="space-y-4">{experience.map(exp => (
        <div key={exp.id}>
          <div className="flex justify-between items-baseline font-bold text-sm"><span>{exp.company}</span><span className="font-normal text-[10px]">{exp.startDate} – {exp.endDate}</span></div>
          <div className="italic text-[10px] text-slate-500 mb-1">{exp.position}</div>
          <ul className="list-disc list-inside text-[11px] space-y-1">{exp.description.map((b, i) => b && <li key={i}>{b}</li>)}</ul>
        </div>
      ))}</div></section>
      {renderInternships('standard')}
      {renderProjects('standard')}
      <section className="mb-6"><SectionTitle title="Expertise" /><p className="text-[11px] leading-relaxed">{skills.join(' • ')}</p></section>
      <section><SectionTitle title="Education" />{education.map(edu => (
        <div key={edu.id} className="flex justify-between text-[11px] mb-2"><span><strong>{edu.school}</strong> | {edu.degree}</span><span>{edu.graduationDate}</span></div>
      ))}</section>
    </div>
  );

  const renderMinimal = () => (
    <div id="resume-content" className="p-12 bg-white min-h-[1056px] text-slate-700 max-w-[816px] mx-auto font-light border">
      <header className="mb-10">
        <h1 className="text-4xl font-extralight text-slate-900 mb-3 tracking-tight">{personalInfo.fullName}</h1>
        <div className="flex flex-wrap gap-4 text-[10px] text-slate-400 font-medium">
          <span className="flex items-center gap-1"><Mail size={12} /> {personalInfo.email}</span>
          <span className="flex items-center gap-1"><MapPin size={12} /> {personalInfo.location}</span>
          {personalInfo.website && <span className="flex items-center gap-1"><Globe size={12} /> {personalInfo.website}</span>}
        </div>
      </header>
      <section className="mb-8 border-l-2 border-slate-100 pl-4 py-1"><p className="text-[13px] leading-relaxed text-slate-500 italic">"{personalInfo.summary}"</p></section>
      <section className="mb-8">
        <SectionTitle title="Career Journey" border={false} />
        <div className="space-y-6">
          {experience.map(exp => (
            <div key={exp.id}>
              <h3 className="font-bold text-slate-900 text-sm">{exp.position}</h3>
              <div className="text-[10px] text-slate-400 mb-2">{exp.company} • {exp.startDate} – {exp.endDate}</div>
              <ul className="space-y-1.5 text-[11px] text-slate-600">{exp.description.map((b, i) => b && <li key={i} className="flex gap-2"><span>•</span>{b}</li>)}</ul>
            </div>
          ))}
        </div>
      </section>
      {renderInternships('minimal')}
      {renderProjects('minimal')}
      <section className="mb-8"><SectionTitle title="Core Skills" border={false} /><div className="flex flex-wrap gap-x-4 gap-y-1 text-[11px] font-medium text-slate-500">{skills.map((s, i) => <span key={i}>{s}</span>)}</div></section>
      <section><SectionTitle title="Education" border={false} />{education.map(edu => <div key={edu.id} className="text-[11px] mb-1"><strong>{edu.school}</strong>, {edu.degree}</div>)}</section>
    </div>
  );

  const renderExecutive = () => (
    <div id="resume-content" className="p-10 bg-white min-h-[1056px] text-slate-800 max-w-[816px] mx-auto border shadow-2xl relative overflow-hidden">
      <div className="absolute top-0 right-0 w-32 h-32 bg-slate-50 -mr-16 -mt-16 rounded-full"></div>
      <header className="border-b-4 border-slate-900 pb-8 mb-10 flex justify-between items-end relative z-10">
        <div>
           <h1 className="text-5xl font-black text-slate-900 leading-[0.9] tracking-tighter">{personalInfo.fullName.split(' ')[0]}<br/><span className="text-indigo-600">{personalInfo.fullName.split(' ').slice(1).join(' ')}</span></h1>
        </div>
        <div className="text-right text-[10px] space-y-1 font-black uppercase tracking-widest text-slate-500">
          <div>{personalInfo.email}</div>
          <div>{personalInfo.phone}</div>
          <div className="text-indigo-600">{personalInfo.location}</div>
        </div>
      </header>
      <div className="grid grid-cols-12 gap-10">
        <div className="col-span-8 space-y-8">
           <section>
             <h2 className="text-sm font-black uppercase text-slate-900 border-b border-slate-100 mb-4 tracking-widest">Professional Profile</h2>
             <p className="text-[11px] leading-relaxed text-justify text-slate-600">{personalInfo.summary}</p>
           </section>
           <section>
             <h2 className="text-sm font-black uppercase text-slate-900 border-b border-slate-100 mb-4 tracking-widest">Selected Experience</h2>
             <div className="space-y-6">
                {experience.map(exp => (
                  <div key={exp.id}>
                    <div className="flex justify-between items-center mb-1"><h3 className="font-bold text-sm text-slate-900">{exp.position}</h3><span className="text-[9px] font-black text-indigo-700 bg-indigo-50 px-2 py-0.5 rounded">{exp.startDate} – {exp.endDate}</span></div>
                    <div className="text-[10px] font-black uppercase text-slate-400 mb-3 tracking-wider">{exp.company}</div>
                    <ul className="space-y-2 text-[11px] text-slate-700">{exp.description.map((b, i) => b && <li key={i} className="flex gap-2"><span>•</span>{b}</li>)}</ul>
                  </div>
                ))}
             </div>
           </section>
           {renderInternships('executive')}
           {renderProjects('executive')}
        </div>
        <div className="col-span-4 space-y-8">
           <section>
             <h2 className="text-[10px] font-black uppercase text-slate-400 tracking-[0.2em] mb-4">Competencies</h2>
             <div className="space-y-2">
               {skills.map((s, i) => <div key={i} className="text-[10px] font-bold border-r-2 border-indigo-600 pr-3 text-right text-slate-700">{s}</div>)}
             </div>
           </section>
           <section>
             <h2 className="text-[10px] font-black uppercase text-slate-400 tracking-[0.2em] mb-4">Education</h2>
             {education.map(edu => (
               <div key={edu.id} className="mb-4">
                 <div className="text-[11px] font-bold text-slate-900">{edu.degree}</div>
                 <div className="text-[9px] text-slate-500 font-medium">{edu.school}</div>
               </div>
             ))}
           </section>
        </div>
      </div>
    </div>
  );

  const renderModern = () => (
    <div id="resume-content" className="flex bg-white min-h-[1056px] max-w-[816px] mx-auto overflow-hidden border">
      <aside className="w-[30%] bg-slate-900 text-slate-200 p-8">
        <div className="mb-8"><h1 className="text-2xl font-bold text-white mb-2 leading-tight">{personalInfo.fullName}</h1><p className="text-indigo-400 text-[10px] tracking-widest uppercase font-black">{experience[0]?.position || 'Specialist'}</p></div>
        <div className="space-y-8">
           <section><h2 className="text-[10px] font-black uppercase text-indigo-400 mb-3 tracking-widest">Reach</h2><div className="space-y-3 text-[10px]"><div className="flex items-center gap-2 opacity-80"><Mail size={12}/>{personalInfo.email}</div><div className="flex items-center gap-2 opacity-80"><Phone size={12}/>{personalInfo.phone}</div><div className="flex items-center gap-2 opacity-80"><MapPin size={12}/>{personalInfo.location}</div></div></section>
           <section><h2 className="text-[10px] font-black uppercase text-indigo-400 mb-3 tracking-widest">Stack</h2><div className="flex flex-wrap gap-1.5">{skills.map((s, i) => <span key={i} className="bg-slate-800 px-2 py-1 rounded text-[9px] font-bold border border-slate-700">{s}</span>)}</div></section>
           <section><h2 className="text-[10px] font-black uppercase text-indigo-400 mb-3 tracking-widest">Academics</h2>{education.map(edu => <div key={edu.id} className="mb-3"><div className="text-[10px] font-bold text-white leading-tight">{edu.degree}</div><div className="text-[9px] text-slate-400 font-medium mt-0.5">{edu.school}</div></div>)}</section>
        </div>
      </aside>
      <main className="w-[70%] p-10 text-slate-800 bg-white">
        <section className="mb-8"><SectionTitle title="Narrative" /><p className="text-[11px] text-slate-600 leading-relaxed text-justify">{personalInfo.summary}</p></section>
        <section className="mb-8"><SectionTitle title="Timeline" /><div className="space-y-6">{experience.map(exp => (
          <div key={exp.id}><div className="flex justify-between mb-1"><h3 className="font-bold text-sm text-slate-900">{exp.position}</h3><span className="text-[10px] font-bold text-indigo-600">{exp.startDate} – {exp.endDate}</span></div><div className="text-[9px] font-black text-slate-400 uppercase mb-3 tracking-wider">{exp.company}</div><ul className="space-y-1.5 text-[11px] text-slate-600">{exp.description.map((b, i) => b && <li key={i} className="flex gap-2"><span className="text-indigo-300">•</span>{b}</li>)}</ul></div>
        ))}</div></section>
        {renderInternships('modern')}
        {renderProjects('modern')}
      </main>
    </div>
  );

  return (
    <div className="sticky top-8 animate-fade-in-up">
      <div className="resume-preview transition-all duration-500 hover-scale">
        {template === 'classic' && renderClassic()}
        {template === 'modern' && renderModern()}
        {template === 'minimal' && renderMinimal()}
        {template === 'executive' && renderExecutive()}
      </div>
      <div className="mt-4 flex gap-2 justify-center">
        <button onClick={downloadPDF} className="flex items-center gap-2 bg-red-600 text-white px-4 py-2 rounded-lg hover:bg-red-700 transition-colors">
          <Download size={16} />
          Download PDF
        </button>
        <button onClick={downloadDOC} className="flex items-center gap-2 bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 transition-colors">
          <Download size={16} />
          Download DOC
        </button>
        <button onClick={downloadDOCX} className="flex items-center gap-2 bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 transition-colors">
          <Download size={16} />
          Download DOCX
        </button>
      </div>
    </div>
  );
};

export default Preview;
