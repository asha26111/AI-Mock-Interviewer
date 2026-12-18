# PrepAI — AI Mock Interview Platform

A full-stack AI Mock Interview Platform built with **React (Vite)**, **Node.js / Express**, and **MongoDB**. Candidates can practice role-specific **Technical**, **HR**, **Behavioral**, and **Mixed** mock interviews, write code in an embedded Monaco editor, record voice answers, and receive detailed scorecards and improvement suggestions.

---

## Features

- **Authentication & Profile Management:** JWT-based registration, login, logout, and editable candidate profile (target role, experience level, bio).
- **Dashboard & Analytics:** Overview of total sessions, completed interviews, average score, and quick access to recent sessions.
- **Configurable Mock Interviews:**
  - **Job Role:** Preset roles (Frontend, Backend, Full Stack, Data Scientist, DevOps, etc.) or custom role input.
  - **Interview Category:** Technical, HR, Behavioral, or Mixed.
  - **Difficulty Level:** Easy (3 questions), Medium (5 questions), or Hard (7 questions).
  - **Optional Resume Upload:** Parse PDF resumes to tailor questions to your background.
- **Interactive Interview Room:**
  - Question-by-question flow with live progress bar.
  - Text answers, **voice recording** (transcribed via AssemblyAI), and **AI interviewer audio** (via Murf AI).
  - **Monaco Code Editor** for live coding challenges (`write`, `fix`, `explain`).
- **AI + Rule-Based Fallback Engine:** Uses Google Gemini (`gemini-3.8-flash`) for dynamic question generation, code evaluation, and feedback—with an automatic rule-based fallback if external AI credentials are unavailable.
- **Feedback Reports & History:** Overall score, category scorecards (Communication, Technical Knowledge, Problem Solving, Code Quality, Confidence), strengths, improvement suggestions, full session transcript, and paginated history management.

---

## Tech Stack

- **Frontend:** React 18, Vite, React Router DOM v6, Axios, Monaco Editor (`@monaco-editor/react`), React Icons
- **Backend:** Node.js, Express, MongoDB, Mongoose, JWT (`jsonwebtoken`), `bcryptjs`, Multer, `pdf-parse`
- **AI & Voice Services:** Google Generative AI (`@google/generative-ai`), AssemblyAI (speech-to-text), Murf AI (text-to-speech)

---

## Project Structure

```text
Mock_Interviewer/
├── client/                     # React + Vite frontend
│   ├── index.html
│   ├── vite.config.js          # Proxies /api -> http://localhost:5000
│   └── src/
│       ├── components/         # Navbar, ProtectedRoute, CodeEditor, VoiceRecorder, InterviewCard, ScoreCard, AudioPlayer
│       ├── pages/              # LoginPage, HomePage, InterviewSetupPage, InterviewPage, FeedbackPage, HistoryPage, ProfilePage
│       ├── services/           # api.js, authService.js, interviewService.js, historyService.js
│       └── utils/              # toast.jsx
└── server/                     # Node.js + Express backend
    ├── server.js
    ├── .env.example
    └── src/
        ├── app.js
        ├── config/             # env.js, gemini.config.js
        ├── constants/          # prompts.js
        ├── controllers/        # auth, interview, resume, history
        ├── middleware/         # auth.middleware.js, upload.middleware.js
        ├── models/             # User, Interview, Resume
        ├── routes/             # auth, interview, resume, history
        └── services/           # interview, fallbackAi, gemini, assemblyai, murf, resume, history
```

---

## Getting Started

### Prerequisites

- **Node.js** (v18+ recommended)
- **MongoDB** running locally on `127.0.0.1:27017` (or a MongoDB Atlas connection string)

### 1. Configure Environment Variables

Copy `server/.env.example` to `server/.env` and fill in your values:

```bash
cp server/.env.example server/.env
```

```env
PORT=5000
MONGODB_URI=mongodb://127.0.0.1:27017/ai-mock-interview
JWT_SECRET=your_jwt_secret_here
GEMINI_API_KEY=your_gemini_api_key_here
ASSEMBLYAI_API_KEY=your_assemblyai_api_key_here
MURF_API_KEY=your_murf_api_key_here
CLIENT_URL=http://localhost:5173
```

> **Note:** `GEMINI_API_KEY`, `ASSEMBLYAI_API_KEY`, and `MURF_API_KEY` are optional—if omitted or unavailable, the platform automatically falls back to built-in rule-based question generation and feedback, and text answers remain fully functional.

### 2. Install Dependencies & Run Backend

```bash
cd server
npm install
npm run dev
```

The backend runs on `http://localhost:5000` (health check: `GET /api/health`).

### 3. Install Dependencies & Run Frontend

In a second terminal:

```bash
cd client
npm install
npm run dev
```

Open `http://localhost:5173/` in your browser.

---

## API Endpoints

| Area | Method & Path | Description |
| :--- | :--- | :--- |
| **Health** | `GET /api/health` | Server health check |
| **Auth** | `POST /api/auth/register` | Register a new user |
| **Auth** | `POST /api/auth/login` | Log in and receive JWT |
| **Auth** | `GET /api/auth/me` | Get current user profile |
| **Auth** | `PUT /api/auth/profile` | Update user profile |
| **Resume** | `POST /api/resume/upload` | Upload & parse PDF resume |
| **Resume** | `GET /api/resume` | Get saved resume |
| **Interview** | `POST /api/interview/start` | Start a new mock interview |
| **Interview** | `GET /api/interview/:id` | Get interview details |
| **Interview** | `POST /api/interview/:id/answer` | Submit text answer |
| **Interview** | `POST /api/interview/:id/code` | Submit & evaluate code |
| **Interview** | `POST /api/interview/transcribe` | Transcribe voice recording |
| **Interview** | `POST /api/interview/:id/end` | End interview & generate feedback |
| **History** | `GET /api/history` | Get paginated interview history |
| **History** | `DELETE /api/history/:id` | Delete a single interview |
| **History** | `DELETE /api/history/clear` | Clear all interview history |
