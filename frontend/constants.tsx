
import { ResumeData } from './types';

// Fixed: Added missing 'id', 'userId', and 'updatedAt' properties to INITIAL_RESUME_DATA 
// to ensure it matches the ResumeData interface requirements.
export const INITIAL_RESUME_DATA: ResumeData = {
  id: 'initial-id',
  userId: 'none',
  updatedAt: Date.now(),
  personalInfo: {
    fullName: 'John Doe',
    email: 'john.doe@example.com',
    phone: '+1 (555) 000-0000',
    location: 'San Francisco, CA',
    website: 'linkedin.com/in/johndoe',
    summary: 'Experienced software engineer with a passion for building scalable web applications and leading cross-functional teams.',
  },
  experience: [
    {
      id: '1',
      company: 'Tech Solutions Inc.',
      position: 'Senior Software Engineer',
      location: 'San Francisco, CA',
      startDate: '2020-01',
      endDate: 'Present',
      description: [
        'Led the development of a flagship cloud-based analytics platform.',
        'Mentored junior developers and improved team deployment speed by 40%.',
        'Implemented modern React patterns and Redux for state management.'
      ],
    },
  ],
  internships: [
    {
      id: 'int-1',
      organization: 'StartUp Alpha',
      role: 'Software Engineering Intern',
      location: 'Remote',
      startDate: '2019-06',
      endDate: '2019-08',
      description: [
        'Contributed to the core API using Node.js and Express.',
        'Collaborated with the design team to implement responsive UI components.'
      ],
    }
  ],
  education: [
    {
      id: '1',
      school: 'University of Technology',
      degree: 'B.S. in Computer Science',
      location: 'Austin, TX',
      graduationDate: '2019-05',
    },
  ],
  skills: ['React', 'TypeScript', 'Node.js', 'PostgreSQL', 'AWS', 'Docker'],
  projects: [
    {
      id: '1',
      name: 'Portfolio Website',
      link: 'github.com/johndoe/portfolio',
      description: 'Built a responsive portfolio using Next.js and Tailwind CSS.',
    },
  ],
};

export const TEMPLATES = [
  { id: 'classic', name: 'Classic Pro', color: 'bg-slate-800' },
  { id: 'modern', name: 'Modern Creative', color: 'bg-indigo-600' },
  { id: 'minimal', name: 'Minimalist Clean', color: 'bg-slate-200' },
  { id: 'executive', name: 'Executive Suite', color: 'bg-amber-700' },
];
