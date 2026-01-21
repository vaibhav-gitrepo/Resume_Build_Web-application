
# 💎 AI Resume Architect - Web-Based Resume Builder with AI Assistance

AI Resume Architect is a modern web-based application that helps users create professional resumes with the power of AI. The application features a React frontend, Flask backend, PostgreSQL database, and integrates Google's Gemini AI for intelligent content suggestions, bullet point generation, and resume analysis to improve ATS (Applicant Tracking System) scores.

---

## 📋 Table of Contents
- [Features](#features)
- [System Requirements](#system-requirements)
- [Libraries and Dependencies](#libraries-and-dependencies)
- [Installation and Setup](#installation-and-setup)
- [Running the Application](#running-the-application)
- [How AI Helps in Content Modification](#how-ai-helps-in-content-modification)
- [Troubleshooting](#troubleshooting)
- [Contributing](#contributing)

---

## ✨ Features
- **User Authentication**: Secure login/signup system
- **Resume Editor**: Intuitive drag-and-drop interface for building resumes
- **AI-Powered Content Generation**: Automatic bullet point suggestions, summary improvements, and project descriptions
- **Resume Analysis**: ATS score analysis and optimization recommendations
- **Multiple Templates**: Classic resume templates with PDF export
- **Real-time Preview**: Live preview of resume changes
- **Local Storage**: Option for local storage or remote PostgreSQL database

---

## 🖥️ System Requirements
- **Operating System**: Windows 10+, macOS 10.15+, or Linux
- **Python**: Version 3.9 or higher
- **Node.js**: Version 18.0 or higher
- **PostgreSQL**: Version 12 or higher (optional, for remote storage)
- **Google Gemini API Key**: Required for AI features

---

## 📦 Libraries and Dependencies

### Backend (Python/Flask)
- **Flask**: Web framework for API development
- **Flask-CORS**: Cross-origin resource sharing support
- **psycopg2-binary**: PostgreSQL database adapter
- **python-dotenv**: Environment variable management
- **google-generativeai**: Google's Gemini AI integration

### Frontend (React/TypeScript)
- **React**: UI library for building user interfaces
- **React DOM**: React rendering library
- **@google/genai**: Google Generative AI client
- **docx**: Word document generation
- **html2pdf.js**: PDF generation from HTML
- **lucide-react**: Icon library
- **Tailwind CSS**: Utility-first CSS framework
- **Vite**: Build tool and development server
- **TypeScript**: Typed JavaScript for better development experience

### Development Dependencies
- **@types/node**: TypeScript definitions for Node.js
- **@types/react**: TypeScript definitions for React
- **@types/react-dom**: TypeScript definitions for React DOM
- **@vitejs/plugin-react**: Vite plugin for React
- **autoprefixer**: CSS post-processing tool
- **postcss**: CSS processing tool
- **typescript**: TypeScript compiler

---

## 🚀 Installation and Setup

### Local Development

#### Step 1: Clone the Repository
```bash
git clone <repository-url>
cd resume-builder-web-app
```

#### Step 2: Set Up Environment Variables
Create a `.env` file in the root directory:
```env
GOOGLE_API_KEY=your_google_gemini_api_key_here
```

#### Step 3: PostgreSQL Database Setup (Optional)
1. **Install PostgreSQL**: Download and install from [postgresql.org](https://www.postgresql.org/)
2. **Create Database**: Open pgAdmin or psql and run:
   ```sql
   CREATE DATABASE resume_architect;
   ```
3. **Create Tables**:
   ```sql
   CREATE TABLE users (
     id TEXT PRIMARY KEY,
     email TEXT UNIQUE NOT NULL,
     password TEXT NOT NULL,
     resumes JSONB DEFAULT '[]'
   );

   CREATE TABLE resumes (
     id TEXT PRIMARY KEY,
     user_id TEXT REFERENCES users(id),
     updated_at BIGINT,
     data JSONB NOT NULL
   );
   ```

#### Step 4: Backend Setup
1. **Navigate to project root**:
   ```bash
   cd /path/to/project
   ```
2. **Create virtual environment**:
   ```bash
   python -m venv venv
   ```
3. **Activate environment**:
   - Windows: `venv\Scripts\activate`
   - Mac/Linux: `source venv/bin/activate`
4. **Install Python dependencies**:
   ```bash
   pip install flask flask-cors psycopg2-binary python-dotenv google-generativeai
   ```

#### Step 5: Frontend Setup
1. **Navigate to frontend directory**:
   ```bash
   cd frontend
   ```
2. **Install Node.js dependencies**:
   ```bash
   npm install
   ```

### Cloud Deployment

#### Prerequisites
- GitHub account
- Render account (free tier available)
- Google Gemini API key

#### Step 1: Deploy Frontend to GitHub Pages
1. **Create GitHub Repository**:
   - Go to GitHub and create a new repository
   - Push your code: `git remote add origin <repo-url> && git push -u origin main`

2. **Enable GitHub Pages**:
   - Go to repository Settings > Pages
   - Set Source to "GitHub Actions"
   - The workflow will automatically build and deploy on push to main

#### Step 2: Deploy Backend to Render
1. **Create Render Account**: Sign up at [render.com](https://render.com)

2. **Create Web Service**:
   - Connect your GitHub repository
   - Select Python environment
   - Set Build Command: `pip install -r requirements.txt`
   - Set Start Command: `python app.py`

3. **Set Environment Variables**:
   - Add `GOOGLE_API_KEY` with your Gemini API key
   - Optionally add other variables like `FLASK_ENV=production`

4. **Deploy**: Click "Create Web Service" to deploy

#### Step 3: Update Frontend Configuration
1. **Get Render URL**: After deployment, note your backend URL (e.g., `https://your-app.onrender.com`)

2. **Update API URL**:
   - Edit `frontend/vite.config.ts`
   - Change `'https://your-render-app.onrender.com'` to your actual Render URL

3. **Redeploy Frontend**:
   - Commit and push the change
   - GitHub Actions will automatically redeploy

#### Step 4: Test Deployment
- Frontend: Visit your GitHub Pages URL
- Backend: Test API endpoints (e.g., `https://your-app.onrender.com/api/health`)
- Full App: Ensure login, resume editing, and AI features work

---

## ▶️ Running the Application

You will need **two terminals** open.

### Terminal 1: Start the Backend API
```bash
# From project root (ensure virtual environment is activated)
python app.py
```
*The Flask server will start at http://localhost:5000*

### Terminal 2: Start the Frontend
```bash
# From frontend directory
npm run dev
```
*The React development server will start at http://localhost:3000*

### Step 3: Access the Application
1. Open your browser and navigate to `http://localhost:3000`
2. Create an account or log in
3. Start building your resume with AI assistance

---

## 🤖 How AI Helps in Content Modification

The application integrates Google's Gemini AI to enhance resume content and improve ATS compatibility. Here's how AI assists:

### 1. **Bullet Point Generation**
- **Function**: Generates professional, impactful resume bullet points
- **Input**: Job title, job description, and current resume text
- **Output**: 4 tailored bullet points with strong action verbs and metrics
- **Impact on RESUME Score**: Increases keyword relevance and professional language usage

### 2. **Professional Summary Improvement**
- **Function**: Rewrites and enhances professional summaries
- **Input**: Current summary and target job description
- **Output**: 2 rewritten summaries and 2 keyword/tone tips
- **Impact on RESUME Score**: Improves clarity, conciseness, and job alignment

### 3. **Project Description Enhancement**
- **Function**: Improves project descriptions for better impact
- **Input**: Project name, current description, and job description
- **Output**: Refined description focusing on "why" and "results"
- **Impact on RESUME Score**: Enhances readability and relevance to target roles

### 4. **Resume Analysis and Scoring**
- **Function**: Analyzes resume against job descriptions
- **Input**: Resume text and target job description
- **Output**: ATS score (0-100) and specific improvement recommendations
- **Impact on RESUME Score**: Provides actionable insights to optimize for ATS systems

### AI Integration Benefits
- **ATS Optimization**: AI suggestions help pass Applicant Tracking Systems
- **Keyword Integration**: Automatically incorporates relevant keywords
- **Professional Polish**: Enhances language and structure
- **Time Efficiency**: Reduces manual editing time
- **Personalization**: Tailors content to specific job applications

---

## 🔧 Troubleshooting

### Common Issues
- **CORS Errors**: Ensure `flask-cors` is installed and initialized in `app.py`
- **Database Connection**: Verify PostgreSQL is running and credentials in `app.py` are correct
- **Frontend Build Issues**: Run `npm install` in the frontend directory
- **AI Features Not Working**: Check `GOOGLE_API_KEY` in `.env` file
- **Port Conflicts**: Ensure ports 3000 and 5000 are available

### Performance Tips
- Use local storage for development if PostgreSQL setup is complex
- Keep AI API calls minimal to avoid rate limits
- Clear browser cache if UI updates don't reflect

---

## 🤝 Contributing
1. Fork the repository
2. Create a feature branch: `git checkout -b feature-name`
3. Make your changes and test thoroughly
4. Commit your changes: `git commit -am 'Add new feature'`
5. Push to the branch: `git push origin feature-name`
6. Submit a pull request

---

## 📄 License
This project is licensed under the MIT License - see the LICENSE file for details.

---

## 📞 Support
For support or questions, please open an issue on the GitHub repository.
