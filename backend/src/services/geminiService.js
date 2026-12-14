
const GEMINI_API_URL = 'https://generativelanguage.googleapis.com/v1beta/models';

export async function analyzeWithGemini(resumeText, jobDescription, jobTitle = 'Target role') {
  const apiKey = process.env.GEMINI_API_KEY;
  const model = process.env.GEMINI_MODEL || 'gemini-3.5-flash-lite';

  if (!apiKey) {
    throw new Error('Gemini API key is missing from backend environment settings.');
  }

  const prompt = `
You are an experienced Applicant Tracking System (ATS) resume evaluator.

Compare the candidate's resume with the job description.

TARGET ROLE:
${jobTitle}

RESUME:
${resumeText}

JOB DESCRIPTION:
${jobDescription}

ANALYSIS RULES:

CANDIDATE NAME EXTRACTION:
1. Carefully inspect the entire resume text before identifying the candidate's name.
2. The candidate's name is usually located in the resume header, near contact details, email address, phone number, or LinkedIn profile.
3. Look for a real person's full name, including names written in uppercase.
4. Do not mistake section headings such as SUMMARY, SKILLS, EDUCATION, EXPERIENCE, or PROJECTS for a person's name.
5. Do not use the email address, company name, college name, job title, or file name as the candidate's name.
6. Do not return generic values such as "Candidate", "Applicant", "Unknown", or "Resume Owner".
7. If a person's name is clearly identifiable, return it exactly as written in the resume.
8. If multiple names appear, prefer the name in the resume header rather than names mentioned in project descriptions or references.
9. If the name cannot be identified confidently from the extracted resume text, return "Not detected".

SKILL AND JOB MATCHING:
1. Identify exact skill matches using direct resume evidence.
2. Identify partial or transferable skills only when supporting evidence exists.
3. Explain the evidence for every partial skill.
4. Identify genuinely missing required skills.
5. Do not invent qualifications, skills, projects or experience.
6. Do not assume REST API experience merely because Postman is mentioned.
7. Recognise relevant technical evidence from project descriptions, not just skill keywords.
8. Give practical, truthful recommendations.
9. Assess formatting only from the resume content available. Do not claim to inspect visual layout when only text is provided.
10. Give a realistic estimated ATS compatibility score from 0 to 100. This is an estimate, not a guarantee of employer ATS results.
11. Do not reward a candidate for adding skills they do not possess.

Return valid JSON only, using exactly this structure:

{
  "candidateName": "Candidate name or Not detected",
  "overallScore": 0,
  "matchedSkills": [],
  "partialSkills": [
    {
      "skill": "Skill name",
      "reason": "Evidence and explanation"
    }
  ],
  "missingSkills": [],
  "suggestions": [],
  "formattingFeedback": [],
  "summary": "Short overall assessment"
}
`;

  const response = await fetch(
    `${GEMINI_API_URL}/${model}:generateContent`,
    {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'x-goog-api-key': apiKey
      },
      body: JSON.stringify({
        contents: [
          {
            role: 'user',
            parts: [{ text: prompt }]
          }
        ],
        generationConfig: {
          responseMimeType: 'application/json',
          maxOutputTokens: 4096
        }
      })
    }
  );

  const data = await response.json();

  if (!response.ok) {
    const message = data?.error?.message || 'Gemini API request failed.';
    throw new Error(`Gemini API error (${response.status}): ${message}`);
  }

  const generatedText = data?.candidates?.[0]?.content?.parts
    ?.map(part => part.text || '')
    .join('')
    .trim();

  if (!generatedText) {
    throw new Error('Gemini returned an empty analysis.');
  }

  let result;

  try {
    result = JSON.parse(generatedText);
  } catch {
    throw new Error('Gemini returned an invalid JSON response. Please try again.');
  }

  return result;
}
