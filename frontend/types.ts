
export type DatabaseType = 'local' | 'remote';

export interface DatabaseConfig {
  type: DatabaseType;
  remoteUrl?: string;
  authToken?: string;
}

export interface User {
  id: string;
  email: string;
  password: string;
  resumes: string[];
}

export interface Experience {
  id: string;
  company: string;
  position: string;
  location: string;
  startDate: string;
  endDate: string;
  description: string[];
}

export interface Education {
  id: string;
  school: string;
  degree: string;
  location: string;
  graduationDate: string;
}

export interface Internship {
  id: string;
  organization: string;
  role: string;
  location: string;
  startDate: string;
  endDate: string;
  description: string[];
}

export interface Project {
  id: string;
  name: string;
  link: string;
  description: string;
}

export interface ResumeData {
  id: string;
  userId: string;
  updatedAt: number;
  personalInfo: {
    fullName: string;
    email: string;
    phone: string;
    location: string;
    website: string;
    summary: string;
  };
  experience: Experience[];
  internships: Internship[];
  education: Education[];
  skills: string[];
  projects: Project[];
}

export type SectionKey = 'summary' | 'experience' | 'internships' | 'education' | 'skills' | 'projects';
export type TemplateType = 'classic' | 'modern' | 'minimal' | 'executive';

export interface AISuggestion {
  text: string;
  type: 'improvement' | 'replacement' | 'keyword' | 'tip';
  targetValue?: string;
  category?: 'rewrites' | 'tips' | 'general';
}
