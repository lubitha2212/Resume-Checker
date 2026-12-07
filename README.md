# AI Resume Checker

A runnable full-stack ATS-style resume analysis app built with React + Vite, Tailwind CSS, Express, MongoDB/Mongoose, JWT, PDF/DOCX parsing, and a transparent rule-based scoring engine.

## Features
- Register/login with hashed passwords and JWT-protected APIs
- Upload PDF/DOCX resumes (5 MB limit), extract text and preview it
- Paste a job description and analyze skills, experience, education, and project/domain relevance
- Weighted ATS estimate: Skills 40%, Experience 15%, Education 15%, Projects/domain 30%
- Matched/missing/partial skills, improvement suggestions, analysis history and deletion
- Download a printable HTML report (use browser Print → Save as PDF)
- Responsive dark navy/purple dashboard

> The score is an estimate based on transparent keyword/rule matching. It is not an actual ATS result or a guarantee of passing an employer's screening system.

## Requirements
- Windows 11
- Node.js 20+ (Node 22 recommended)
- MongoDB Community Server running locally OR a MongoDB Atlas connection string

## Run on Windows (two terminals)
1. Extract this ZIP.
2. Open CMD in the extracted `ai-resume-checker` folder.
3. Copy environment examples:
   - `copy backend\.env.example backend\.env`
   - `copy frontend\.env.example frontend\.env`
4. Edit `backend\.env` and set `MONGO_URI`. For local MongoDB, the default is:
   `mongodb://127.0.0.1:27017/ai_resume_checker`
5. Install packages:
   ```
   cd backend
   npm install
   cd ..\frontend
   npm install
   ```
6. Start backend in Terminal 1:
   ```
   cd backend
   npm run dev
   ```
   Expected: API running at http://localhost:5000 and MongoDB connected.
7. Start frontend in Terminal 2:
   ```
   cd frontend
   npm run dev
   ```
8. Open http://localhost:5173, register an account, upload a PDF/DOCX, paste a job description, and analyze.

## Sample job description
See `sample-data/sample-job-description.txt`. A DOCX sample resume is included as `sample-data/sample-resume.docx`.

## API overview
| Method | Endpoint | Auth | Purpose |
|---|---|---|---|
| POST | `/api/auth/register` | No | Create account |
| POST | `/api/auth/login` | No | Login |
| GET | `/api/auth/me` | Yes | Current user |
| POST | `/api/resumes/upload` | Yes | Upload PDF/DOCX |
| POST | `/api/analysis` | Yes | Analyze resume against job description |
| GET | `/api/analysis` | Yes | List history |
| GET | `/api/analysis/:id` | Yes | Get report |
| DELETE | `/api/analysis/:id` | Yes | Delete report |
| GET | `/api/health` | No | Health check |

All protected endpoints use `Authorization: Bearer <token>`. Upload uses multipart form-data field `resume`. Analysis JSON:
```json
{
  "resumeId": "MONGODB_RESUME_ID",
  "jobTitle": "Junior Java Developer",
  "company": "Example company",
  "jobDescription": "Paste the complete job description here"
}
```

## Postman quick test
1. Register with `POST http://localhost:5000/api/auth/register`, body → raw → JSON:
   `{"name":"Demo User","email":"demo@example.com","password":"Demo@12345"}`
2. Copy `token` from response.
3. Upload: `POST /api/resumes/upload`, Authorization Bearer token, Body → form-data, key `resume` (type File).
4. Copy `resume._id`.
5. Analyze: `POST /api/analysis`, Bearer token, JSON as shown above.
6. List history: `GET /api/analysis`.

## GitHub upload
Create an empty GitHub repository, then from the project root:
```
git init
git add .
git commit -m "Build AI Resume Checker full-stack application"
git branch -M main
git remote add origin https://github.com/YOUR-USERNAME/ai-resume-checker.git
git push -u origin main
```
Do not commit real `.env` files, passwords, tokens, or private resumes. `.gitignore` excludes them.

## Deployment notes
- Deploy backend to Render/Railway and set `MONGO_URI`, `JWT_SECRET`, `CLIENT_URL`, and `NODE_ENV=production`.
- Deploy frontend to Vercel/Netlify and set `VITE_API_URL` to the deployed backend URL plus `/api`.
- Configure backend CORS `CLIENT_URL` to the deployed frontend origin.
- Use MongoDB Atlas for hosted database. Set a strong unique JWT secret.
- For production, add HTTPS, rate limiting, monitoring, malware scanning, and a privacy/retention policy before accepting public resumes.

## Important limitations
- This is a complete runnable portfolio MVP, not a legally validated hiring system.
- Parsing quality depends on PDF/DOCX structure. Scanned image-only PDFs need OCR, which is not included.
- Analysis uses local rules and keyword matching; optional external AI integration is intentionally not required, so it works without API keys.
