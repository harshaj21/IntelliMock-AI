# IntelliMock AI

An AI mock-interview platform. Upload your resume and **Sarah**, an AI recruiter, asks **10 questions generated from your own experience**, adapting each one to your previous answer. Practise coding problems with an AI coach and rubric-based grading, and track an **Interview Readiness** score.

## Tech stack

| Layer | Technology |
|---|---|
| Frontend | React 18, Vite, React Router, Lucide icons, hand-written 3D CSS (no UI framework) |
| Backend | Python 3.10+, FastAPI, SQLite (users and progress) |
| LLM | Groq API, `llama-3.3-70b-versatile`, strict JSON output |
| Hints (RAG) | FAISS index of coding concepts, hashing text vectoriser (offline, no model download) |
| Resume parsing | PyMuPDF text extraction, then LLM to structured profile |
| Voice | Browser Web Speech API (`speechSynthesis` and `SpeechRecognition`) |
| Webcam | `navigator.mediaDevices.getUserMedia` |

## Run it (about 5 minutes)

You need Python 3.10+, Node 18+ and a free Groq key from https://console.groq.com/keys.

**1. Backend**
```bash
cd backend
python -m venv .venv
source .venv/bin/activate        # Windows: .venv\Scripts\activate
pip install -r requirements.txt
cp .env.example .env             # Windows: copy .env.example .env
# open .env and paste your GROQ_API_KEY
uvicorn main:app --reload --port 8000
```

**2. Frontend** (new terminal)
```bash
cd frontend
npm install
npm run dev
```
Open **http://localhost:5173**, create an account, then try **AI interview**. Use **Chrome or Edge** for voice input.

## How it works

**Dynamic interview (`backend/interview.py`)**
1. `POST /api/resume`: PyMuPDF extracts text, Llama-3.3 returns a profile (skills, projects, experience).
2. `POST /api/interview/start`: Sarah writes question 1 using the profile.
3. `POST /api/interview/answer`: the model receives the profile, the full transcript and the latest answer. It scores the answer (relevance, clarity, depth), gives a one-line tip, and writes the next question. Vague answers get a sharper follow-up. Strong answers go deeper or move on.
4. A phase plan guides the 10 questions: warm-up, resume deep-dives, technical probing, a challenge, two STAR behavioural questions, a scenario and a closing question. The wording is never pre-written.
5. `POST /api/interview/report`: a final analysis (STAR, communication, technical depth, resume alignment, per-question feedback) plus local stats such as filler words and whether you quantified results.

**Code workspace**: tests run in a Web Worker (3 s timeout) in your browser. Submitting sends the code and test result to `/api/evaluate`, where Llama-3.3 grades complexity, naming and readability at temperature 0 with a few-shot example. Final score = 55% correctness + 20% complexity + 10% naming + 15% readability.

**AI coach (`backend/rag.py`)**: your question and the problem are embedded and matched against a FAISS index. A plain "Get a hint" is answered straight from FAISS (no LLM call, so it is fast and free). Specific questions send the retrieved hints plus your code to the LLM, which is told never to reveal the solution.

**Adaptive difficulty**: the dashboard recommends Easy, Medium or Hard problems from your algorithm score.

## API

| Method | Path | Purpose |
|---|---|---|
| POST | `/api/auth/signup`, `/api/auth/login` | Register, log in (returns token) |
| GET | `/api/me` | Current user and progress |
| PUT | `/api/progress` | Save progress |
| POST | `/api/resume` | Upload PDF, returns profile |
| POST | `/api/interview/start`, `/answer`, `/report` | Interview engine |
| POST | `/api/hint`, `/api/evaluate` | Coach and code grading |
| GET | `/api/health` | Checks the key is configured |

## Project structure
```
backend/   main.py (routes) · interview.py · coding.py · rag.py · resume.py · auth.py · llm.py
frontend/  src/pages (Landing, Auth, Dashboard, Technical, Workspace, Interview, Report)
           src/components (Tilt, Radar, Nav) · src/problems.js · src/styles.css (3D design)
```

## Design notes
Palette: midnight indigo base, ultraviolet primary, cyan as a cool analogous accent and coral as the warm complement for calls to action. 3D elements: rotating cube hero, cursor-tilting glass cards, press-down buttons and Sarah's orb with orbiting rings that pulses while she speaks.

## Known limits (and fixes)
- Interview sessions live in server memory and reset when the server restarts. Persist them in SQLite or Redis for production.
- Scanned or image-only PDFs are rejected. Add OCR (e.g. Tesseract) to support them.
- Code execution is JavaScript only and runs in the browser. For untrusted multi-language execution, add a sandboxed runner (Docker or Judge0).
- LLM grading can occasionally be off for very unusual solutions. Correctness always comes from real test results, which limits the damage.
- Set a long random `APP_SECRET` in `.env` before deploying, and restrict CORS origins in `main.py`.

## Troubleshooting
- **"GROQ_API_KEY is not set"**: create `backend/.env` and restart uvicorn.
- **Login says it cannot reach the backend**: start uvicorn on port 8000.
- **Mic button shows an error**: use Chrome or Edge and allow microphone access; typing always works.
- **`faiss-cpu` fails to install**: use Python 3.10 to 3.12.

## Future scope
B2B portal where companies upload their own problems and use IntelliMock as an automated first screening round, plus a global leaderboard and more languages.
