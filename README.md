
# 💎 AI Resume Architect

A high-performance, AI-driven resume engineering platform built with React and Google Gemini.

---

## 🏗️ Connecting to a Local Database

If you want to use a database installed on your computer (MySQL, MongoDB, PostgreSQL, etc.) to store data, follow these steps.

### 1. Build a Backend API
You cannot connect directly from the browser to your DB. You must create a small server (Node/Express, Python/Flask, etc.) that connects to your DB and provides the following REST API:

- `GET /health` -> Return 200 OK.
- `GET /users` -> Return list of users.
- `POST /users` -> Create/Update a user.
- `GET /resumes` -> Return list of resumes.
- `POST /resumes` -> Create/Update a resume.

### 2. Configure the Connection in the Web App
There are two ways to tell the app about your local server:

#### **Method A: In the App UI (Recommended)**
1. Run this React app.
2. Click the **Settings (Gear Icon)** in the top navigation bar.
3. Select **Remote Server**.
4. In **Endpoint URL**, enter your local server address (e.g., `http://localhost:5000/api`).
5. Click **Initialize Link**.

#### **Method B: In the Source Code**
Update the configuration in the storage service file:
- **File:** `services/storageService.ts`
- **Location:** Line 15 (initialization of `config` variable).
```typescript
let config: DatabaseConfig = {
  type: 'remote',
  remoteUrl: 'http://localhost:5000/api', // Change to your local port
  authToken: '' 
};
```

### 3. Database Schema Requirements
Ensure your local database tables/collections match these fields:
- **Users Table:** `id` (string), `email` (string), `password` (string), `resumes` (array/json).
- **Resumes Table:** `id` (string), `userId` (string), `updatedAt` (bigint), `personalInfo` (json), `experience` (json), `internships` (json), `education` (json), `skills` (json), `projects` (json).

---

## 🛡️ Important: CORS Settings
When running a local server, ensure you have **CORS (Cross-Origin Resource Sharing)** enabled for `http://localhost:3000` (or whichever port this app is running on), otherwise the browser will block the requests.

---

## 🚀 AI Engine Specs
- **Logic:** `gemini-3-flash-preview` handles high-speed text generation.
- **Key Location:** Authenticated via `process.env.API_KEY`.
