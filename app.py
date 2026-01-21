import os
from flask import Flask, request, jsonify
from flask_cors import CORS
from dotenv import load_dotenv
import google.generativeai as genai

# Load environment variables
load_dotenv()

app = Flask(__name__)
CORS(app)

# Configure Gemini API
GOOGLE_API_KEY = os.getenv('GOOGLE_API_KEY')
if not GOOGLE_API_KEY:
    raise ValueError("GOOGLE_API_KEY not found in .env file")

genai.configure(api_key=GOOGLE_API_KEY)

# Initialize Gemini model
MODEL_NAME = "gemini-2.0-flash"

# In-memory storage for users and resumes
users_db = []
resumes_db = []


@app.route('/api/health', methods=['GET'])
def health():
    """Health check endpoint"""
    return jsonify({'status': 'ok', 'message': 'Resume Builder API is running'})


@app.route('/api/generate-bullets', methods=['POST'])
def generate_bullets():
    """Generate resume bullet points using Gemini"""
    try:
        data = request.json
        job_title = data.get('jobTitle')
        job_description = data.get('jobDescription')
        current_text = data.get('currentText', '')

        if not job_title or not job_description:
            return jsonify({'error': 'Missing required fields'}), 400

        prompt = f"""
        Job Title: {job_title}
        Target Job Description: {job_description}
        Current Content context: {current_text}

        Task: Generate 4 high-impact, professional resume bullet points. 
        Use strong action verbs (e.g., 'Spearheaded', 'Orchestrated'), include metrics where possible, and align with JD keywords.
        
        Return ONLY a JSON object with this structure:
        {{
            "bulletPoints": ["point1", "point2", "point3", "point4"]
        }}
        """

        model = genai.GenerativeModel(MODEL_NAME)
        response = model.generate_content(prompt)
        
        # Parse the response
        import json
        result = json.loads(response.text)
        return jsonify(result)

    except Exception as e:
        return jsonify({'error': str(e)}), 500


@app.route('/api/improve-project', methods=['POST'])
def improve_project():
    """Improve project description using Gemini"""
    try:
        data = request.json
        project_name = data.get('projectName')
        description = data.get('description')
        job_description = data.get('jobDescription')

        if not all([project_name, description, job_description]):
            return jsonify({'error': 'Missing required fields'}), 400

        prompt = f"""
        Project Name: {project_name}
        Current Description: {description}
        Target Job: {job_description}
        
        Task: Rewrite this project description to be more professional and relevant to the target job. 
        Focus on the 'Why' and 'Result'. Keep it concise (1-2 sentences).
        
        Return ONLY the improved description text, nothing else.
        """

        model = genai.GenerativeModel(MODEL_NAME)
        response = model.generate_content(prompt)
        
        return jsonify({'improvedDescription': response.text.strip()})

    except Exception as e:
        return jsonify({'error': str(e)}), 500


@app.route('/api/improve-summary', methods=['POST'])
def improve_summary():
    """Improve professional summary using Gemini"""
    try:
        data = request.json
        content = data.get('content')
        job_description = data.get('jobDescription')

        if not content or not job_description:
            return jsonify({'error': 'Missing required fields'}), 400

        prompt = f"""
        Current Professional Summary: {content}
        Target Job Description: {job_description}

        Task:
        1. Provide 2 professional rewrites tailored to the JD.
        2. Provide 2 specific actionable tips for keywords or tone.

        Return ONLY a JSON object with this structure:
        {{
            "suggestions": [
                {{"text": "rewrite1", "type": "rewrite", "category": "professional_summary"}},
                {{"text": "rewrite2", "type": "rewrite", "category": "professional_summary"}},
                {{"text": "tip1", "type": "tip", "category": "keywords"}},
                {{"text": "tip2", "type": "tip", "category": "tone"}}
            ]
        }}
        """

        model = genai.GenerativeModel(MODEL_NAME)
        response = model.generate_content(prompt)
        
        import json
        result = json.loads(response.text)
        return jsonify(result)

    except Exception as e:
        return jsonify({'error': str(e)}), 500


@app.route('/api/analyze-resume', methods=['POST'])
def analyze_resume():
    """Analyze resume for improvements"""
    try:
        data = request.json
        resume_text = data.get('resumeText')
        job_description = data.get('jobDescription')

        if not resume_text or not job_description:
            return jsonify({'error': 'Missing required fields'}), 400

        prompt = f"""
        Resume Content:
        {resume_text}

        Target Job Description:
        {job_description}

        Task: Analyze the resume and provide specific, actionable recommendations to improve ATS (Applicant Tracking System) score
        and relevance to the job description. 

        Return ONLY a JSON object with this structure:
        {{
            "score": 75,
            "recommendations": [
                {{"category": "keywords", "suggestion": "Add specific keywords from JD"}},
                {{"category": "format", "suggestion": "Improve formatting for ATS"}}
            ]
        }}
        """

        model = genai.GenerativeModel(MODEL_NAME)
        response = model.generate_content(prompt)
        
        import json
        result = json.loads(response.text)
        return jsonify(result)

    except Exception as e:
        return jsonify({'error': str(e)}), 500


@app.route('/users', methods=['GET'])
def get_users():
    """Get all users"""
    return jsonify(users_db)


@app.route('/users', methods=['POST'])
def save_user():
    """Save a user"""
    user = request.json
    # Check if user already exists
    existing_index = next((i for i, u in enumerate(users_db) if u['id'] == user['id']), -1)
    if existing_index >= 0:
        users_db[existing_index] = user
    else:
        users_db.append(user)
    return jsonify({'success': True})


@app.route('/resumes', methods=['GET'])
def get_resumes():
    """Get all resumes"""
    return jsonify(resumes_db)


@app.route('/resumes', methods=['POST'])
def save_resume():
    """Save a resume"""
    resume = request.json
    # Check if resume already exists
    existing_index = next((i for i, r in enumerate(resumes_db) if r['id'] == resume['id']), -1)
    if existing_index >= 0:
        resumes_db[existing_index] = resume
    else:
        resumes_db.append(resume)
    return jsonify({'success': True})


if __name__ == '__main__':
    # Development server
    app.run(debug=False, host='0.0.0.0', port=5000)
