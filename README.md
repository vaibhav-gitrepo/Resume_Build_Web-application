
# 💎 AI Resume Architect - Local PostgreSQL & Python Integration

Follow these steps to set up your local development environment using Python/Flask and PostgreSQL.

---

## 🛠️ Step 1: PostgreSQL Setup
1. **Create Database**: Open your SQL tool (pgAdmin or psql) and run:
   ```sql
   CREATE DATABASE resume_architect;
   ```
2. **Create Tables**:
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

---

## 🏗️ Step 2: Python Backend Setup
1. **Install Python**: Ensure Python 3.9+ is installed.
2. **Create a Virtual Environment** (in your project root):
   ```bash
   python -m venv venv
   ```
3. **Activate Environment**:
   - Windows: `venv\Scripts\activate`
   - Mac/Linux: `source venv/bin/activate`
4. **Install Dependencies**:
   ```bash
   pip install flask flask-cors psycopg2-binary
   ```
5. **Configure Database**: Open `app.py` and update the `DB_CONFIG` dictionary with your PostgreSQL password.

---

## 💻 Step 3: Run the Application in VS Code

You will need **two terminals** open in VS Code.

### Terminal 1: Python API
```bash
# Ensure venv is activated
python app.py
```
*The server will start at http://localhost:5000*

### Terminal 2: React Frontend
```bash
npm install
npm run dev
```
*The app will start at http://localhost:3000 (or similar)*

---

## 🔗 Step 4: Connecting the App
1. Open the application in your browser.
2. Click the **Settings (Gear Icon)**.
3. Switch to **Remote Server**.
4. Set URL to: `http://localhost:5000`.
5. Click **Initialize Link**.

To make this permanent, edit `services/storageService.ts` line 15:
```typescript
let config: DatabaseConfig = {
  type: 'remote',
  remoteUrl: 'http://localhost:5000',
  authToken: ''
};
```

---

## 💡 Troubleshooting
- **CORS Errors**: Ensure `flask-cors` is installed and initialized in `app.py`.
- **DB Connection**: Verify that PostgreSQL is running and your `user/password` in `app.py` is correct.
- **Node Modules**: If the frontend doesn't start, run `npm install` again to ensure all UI libraries are ready.
