import React, { useState } from 'react';
import AuthManager from './components/AuthManager';
import Editor from './components/Editor';
import Preview from './components/Preview';
import { User, ResumeData, SectionKey, TemplateType } from '@/types';
import { INITIAL_RESUME_DATA } from './constants';

const App: React.FC = () => {
  const [user, setUser] = useState<User | null>(null);
  const [resumeData, setResumeData] = useState<ResumeData>(INITIAL_RESUME_DATA);
  const [sectionOrder, setSectionOrder] = useState<SectionKey[]>(['summary', 'experience', 'internships', 'education', 'skills', 'projects']);
  const [template] = useState<TemplateType>('classic');

  const handleAuthSuccess = (authenticatedUser: User) => {
    setUser(authenticatedUser);
  };

  const handleLogout = () => {
    setUser(null);
  };

  const handleResumeChange = (newData: ResumeData) => {
    setResumeData(newData);
  };

  const handleMoveSection = (index: number, direction: 'up' | 'down') => {
    const newOrder = [...sectionOrder];
    if (direction === 'up' && index > 0) {
      [newOrder[index], newOrder[index - 1]] = [newOrder[index - 1], newOrder[index]];
    } else if (direction === 'down' && index < newOrder.length - 1) {
      [newOrder[index], newOrder[index + 1]] = [newOrder[index + 1], newOrder[index]];
    }
    setSectionOrder(newOrder);
  };

  const handleGenerateBullets = (sectionType: 'experience' | 'internships', id: string) => {
    // TODO: Implement AI bullet generation
    console.log('Generate bullets for', sectionType, id);
  };

  const handleImproveSection = (section: SectionKey) => {
    // TODO: Implement AI section improvement
    console.log('Improve section', section);
  };

  const handleSuggestKeywords = () => {
    // TODO: Implement AI keyword suggestions
    console.log('Suggest keywords');
  };

  const handleImproveProject = (projectId: string) => {
    // TODO: Implement AI project improvement
    console.log('Improve project', projectId);
  };

  if (!user) {
    return <AuthManager onAuthSuccess={handleAuthSuccess} />;
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-purple-900 to-slate-900">
      <header className="bg-black/20 backdrop-blur-lg shadow-lg border-b border-white/10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center py-4">
            <h1 className="text-4xl font-bold text-white drop-shadow-lg">Resume Builder</h1>
            <button
              onClick={handleLogout}
              className="px-6 py-2 bg-gradient-to-r from-cyan-500 to-magenta-500 text-white rounded-lg hover:from-cyan-400 hover:to-magenta-400 transition-all shadow-lg hover:shadow-cyan-500/25 font-semibold"
            >
              Logout
            </button>
          </div>
        </div>
      </header>
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          <Editor
            data={resumeData}
            sectionOrder={sectionOrder}
            onChange={handleResumeChange}
            onMoveSection={handleMoveSection}
            onGenerateBullets={handleGenerateBullets}
            onImproveSection={handleImproveSection}
            onSuggestKeywords={handleSuggestKeywords}
            onImproveProject={handleImproveProject}
            isGenerating={false}
          />
          <Preview data={resumeData} template={template} />
        </div>
      </main>
    </div>
  );
};

export default App;
