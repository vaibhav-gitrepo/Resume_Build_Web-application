
import { User, ResumeData, DatabaseConfig } from '@/types';

const USERS_KEY = 'ra_users_db';
const RESUMES_KEY = 'ra_resumes_db';
const DB_CONFIG_KEY = 'ra_db_config';

/**
 * CONFIGURATION: 
 * Set this to 'remote' and 'http://localhost:5000' to use the 
 * Python/Flask PostgreSQL bridge by default.
 */
let config: DatabaseConfig = JSON.parse(
  localStorage.getItem(DB_CONFIG_KEY) || 
  '{"type": "remote", "remoteUrl": "http://localhost:5000"}'
);

const getHeaders = () => {
  const headers: Record<string, string> = { 
    'Content-Type': 'application/json',
    'X-App-Source': 'AI-Resume-Architect'
  };
  if (config.authToken) headers['Authorization'] = `Bearer ${config.authToken}`;
  return headers;
};

export const storage = {
  setConfig: (newConfig: DatabaseConfig) => {
    config = newConfig;
    localStorage.setItem(DB_CONFIG_KEY, JSON.stringify(newConfig));
  },

  getConfig: (): DatabaseConfig => config,

  testConnection: async (): Promise<{success: boolean, message: string}> => {
    if (config.type === 'local') return { success: true, message: 'Local storage is active.' };
    if (!config.remoteUrl) return { success: false, message: 'Remote URL is missing.' };

    try {
      const res = await fetch(`${config.remoteUrl}/api/health`, { headers: getHeaders() });
      if (res.ok) return { success: true, message: 'Connected to Python/PostgreSQL API.' };
      return { success: false, message: `API Error: ${res.status}` };
    } catch (e) {
      return { success: false, message: 'Cannot reach Python server. Is app.py running?' };
    }
  },

  getUsers: async (): Promise<User[]> => {
    if (config.type === 'remote' && config.remoteUrl) {
      try {
        const res = await fetch(`${config.remoteUrl}/users`, { headers: getHeaders() });
        return await res.json();
      } catch (e) {
        return [];
      }
    }
    const data = localStorage.getItem(USERS_KEY);
    return data ? JSON.parse(data) : [];
  },

  saveUser: async (user: User) => {
    if (config.type === 'remote' && config.remoteUrl) {
      await fetch(`${config.remoteUrl}/users`, {
        method: 'POST',
        headers: getHeaders(),
        body: JSON.stringify(user)
      });
      return;
    }
    const users = await storage.getUsers();
    const index = users.findIndex(u => u.id === user.id);
    if (index > -1) users[index] = user;
    else users.push(user);
    localStorage.setItem(USERS_KEY, JSON.stringify(users));
  },

  getUserByEmail: async (email: string): Promise<User | undefined> => {
    const users = await storage.getUsers();
    return users.find(u => u.email === email);
  },

  getResumes: async (): Promise<ResumeData[]> => {
    if (config.type === 'remote' && config.remoteUrl) {
      try {
        const res = await fetch(`${config.remoteUrl}/resumes`, { headers: getHeaders() });
        return await res.json();
      } catch (e) {
        return [];
      }
    }
    const data = localStorage.getItem(RESUMES_KEY);
    return data ? JSON.parse(data) : [];
  },

  getResumeForUser: async (userId: string): Promise<ResumeData | undefined> => {
    const resumes = await storage.getResumes();
    return resumes
      .filter(r => r.userId === userId)
      .sort((a, b) => b.updatedAt - a.updatedAt)[0];
  },

  saveResume: async (resume: ResumeData) => {
    resume.updatedAt = Date.now();
    if (config.type === 'remote' && config.remoteUrl) {
      await fetch(`${config.remoteUrl}/resumes`, {
        method: 'POST',
        headers: getHeaders(),
        body: JSON.stringify(resume)
      });
      return;
    }
    const resumes = await storage.getResumes();
    const index = resumes.findIndex(r => r.id === resume.id);
    if (index > -1) resumes[index] = resume;
    else resumes.push(resume);
    localStorage.setItem(RESUMES_KEY, JSON.stringify(resumes));
  }
};
