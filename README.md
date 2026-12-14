# AI Resume Checker

An AI-powered full-stack web application that analyses resumes against job descriptions and provides estimated ATS compatibility scores, skill-gap analysis, and actionable improvement suggestions.

## Project Overview

AI Resume Checker is designed to help job seekers understand how well their resumes match specific job opportunities. Users can upload their resumes, enter a job description, and receive an intelligent analysis with detailed feedback.

The application integrates Google Gemini AI for resume evaluation and includes a rule-based fallback analyzer.

## Key Features

- **Resume Upload:** Supports PDF and DOCX formats.
- **AI-Powered Analysis:** Uses Google Gemini API to evaluate resumes.
- **ATS Compatibility Score:** Generates an estimated score between 0 and 100.
- **Candidate Name Detection:** Extracts the candidate's name from the resume.
- **Skill Matching:** Identifies matched, partially matched, and missing skills.
- **Improvement Suggestions:** Provides actionable recommendations.
- **Formatting Feedback:** Offers feedback based on extracted resume content.
- **PDF Report Generation:** Generates downloadable analysis reports.
- **Analysis History:** Stores and displays previous analyses.
- **Fallback Analysis:** Uses rule-based analysis when AI is unavailable.

## Technology Stack

### Frontend
- React.js
- Vite
- Tailwind CSS
- Axios
- Lucide React

### Backend
- Node.js
- Express.js
- MongoDB
- Mongoose

### AI and Document Processing
- Google Gemini API
- PDF-Parse
- Mammoth
- PDFKit

## Application Workflow

1. Upload a resume in PDF or DOCX format.
2. Enter the target job title and job description.
3. Extract resume content automatically.
4. Analyse the resume against job requirements.
5. Generate an estimated ATS score.
6. Review matched, partially matched, and missing skills.
7. View improvement suggestions and formatting feedback.
8. Download the analysis as a PDF report.

## Project Structure

```text
AI-Resume-Checker/
├── frontend/
│   ├── src/
│   ├── public/
│   └── package.json
│
├── backend/
│   ├── src/
│   │   ├── controllers/
│   │   ├── models/
│   │   ├── routes/
│   │   └── services/
│   └── package.json
│
└── README.md
```

## Getting Started

### Prerequisites
- Node.js
- MongoDB
- Google Gemini API key
- Git

### 1. Clone the repository

```bash
git clone https://github.com/lubitha2212/AI-Resume-Checker.git
cd AI-Resume-Checker
```

### 2. Install frontend dependencies

```bash
cd frontend
npm install
```

### 3. Install backend dependencies

Open a separate terminal:

```bash
cd backend
npm install
```

### 4. Configure environment variables

Create a `.env` file inside the backend folder and configure the required settings, such as:

- MongoDB connection string
- Gemini API key
- Authentication secrets
- Backend configuration

Never commit `.env` files or expose API keys.

### 5. Run the application

Start the backend and frontend in separate terminals using their configured development scripts.

Open the local URL displayed by Vite in your browser.

## Important Note

The ATS compatibility score is an estimated assessment and does not guarantee actual results from an employer's Applicant Tracking System.

## Future Enhancements

- AI-assisted resume improvement.
- Multiple job-description comparisons.
- Advanced resume formatting analysis.
- Additional career recommendations.
- Cloud deployment.


## Application Screenshots

### Dashboard
![Dashboard](screenshots/Dashboard.jpeg)

### Login Page
![Login Page](screenshots/Login-page.jpeg)

### Resume Upload
![Resume Upload](screenshots/Uploading-page.jpeg)

### ATS Score Analysis
![Score Analysis](screenshots/Score-analysis.jpeg)

### Analysis History
![Analysis History](screenshots/Analysis-History.jpeg)


## Author

**Lubitha S**

Computer Science and Engineering

GitHub: [lubitha2212](https://github.com/lubitha2212)

---

⭐ If you find this project useful, consider giving the repository a star!