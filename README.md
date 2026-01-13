
# AI Resume Architect (Python/Flask)

A sophisticated tool for crafting tailored, ATS-friendly resumes using Google Gemini AI.

## 🚀 Getting Started

### 1. Requirements
*   Python 3.8+
*   Flask
*   `google-generativeai` library

### 2. Set Up API Key
For security, the application uses an environment variable for the Google Gemini API Key.
```bash
export API_KEY='your_gemini_api_key_here'
```

### 3. Install Dependencies
```bash
pip install flask google-generativeai
```

### 4. Run the Server
```bash
python app.py
```
Visit `http://localhost:5000` in your browser.

## 🛠 Features
*   **Tailored AI Bullets**: Generate achievements specific to the target job description.
*   **Summary Optimizer**: Get professional rewrites and actionable advice.
*   **Resume Auditor**: A holistic review of your document against a specific role.
*   **Model Selection**: Switch between Flash and Pro models in the Settings.
*   **Live Preview**: Real-time rendering as you type.
*   **PDF Export**: High-quality document generation.

## 📁 Structure
*   `app.py`: Flask backend and AI proxy.
*   `templates/index.html`: Modern SPA frontend.
*   `static/`: (Optional) Put CSS/JS here if preferred.
