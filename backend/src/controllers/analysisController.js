
import Analysis from '../models/Analysis.js';
import Resume from '../models/Resume.js';

import { analyzeResume } from '../services/analyzer.js';
import { analyzeWithGemini } from '../services/geminiService.js';
import { generateAnalysisPDF } from '../services/pdfReportService.js';

// Extract candidate name from the beginning of the resume text.
function extractCandidateName(resumeText) {
  const ignoredHeadings = [
    'professional summary',
    'career objective',
    'summary',
    'objective',
    'education',
    'experience',
    'projects',
    'projects and experience',
    'technical skills',
    'skills',
    'certifications',
    'contact'
  ];

  const lines = resumeText
    .split('\n')
    .map(line => line.trim())
    .filter(Boolean)
    .slice(0, 8);

  for (const line of lines) {
    const candidate = line
      .split('|')[0]
      .replace(/^(name|candidate name)\s*:\s*/i, '')
      .trim();

    if (!candidate || candidate.includes('@')) continue;

    if (/https?:\/\/|www\.|linkedin\.com|github\.com/i.test(candidate)) {
      continue;
    }

    if (/\d/.test(candidate)) continue;

    if (ignoredHeadings.includes(candidate.toLowerCase())) continue;

    const words = candidate.split(/\s+/);

    if (words.length < 2 || words.length > 5) continue;

    const validName = words.every(word =>
      /^[A-Za-z][A-Za-z.'’-]*\.?$/.test(word)
    );

    if (validName) {
      return candidate;
    }
  }

  return null;
}

// Normalize and validate Gemini analysis output.
function normalizeGeminiResult(result, fallback) {
  if (
    !result ||
    !Number.isFinite(Number(result.overallScore)) ||
    Number(result.overallScore) < 0 ||
    Number(result.overallScore) > 100 ||
    !Array.isArray(result.matchedSkills) ||
    !Array.isArray(result.partialSkills) ||
    !Array.isArray(result.missingSkills) ||
    !Array.isArray(result.suggestions)
  ) {
    throw new Error('Gemini returned incomplete analysis data.');
  }

  const partialSkills = result.partialSkills
    .filter(item => item && typeof item === 'object' && item.skill)
    .map(item => ({
      skill: String(item.skill),
      reason: String(item.reason || '')
    }));

  const formattingFeedback = Array.isArray(result.formattingFeedback)
    ? result.formattingFeedback.map(String)
    : typeof result.formattingFeedback === 'string' &&
      result.formattingFeedback.trim()
      ? [result.formattingFeedback.trim()]
      : [];

  return {
    candidateName:
      typeof result.candidateName === 'string' &&
      result.candidateName.trim()
        ? result.candidateName.trim()
        : 'Not detected',

    overallScore: Math.round(Number(result.overallScore)),

    matchedSkills: result.matchedSkills.map(String),
    partialSkills,
    missingSkills: result.missingSkills.map(String),

    keywords: fallback.keywords || [],
    suggestions: result.suggestions.map(String),

    formattingFeedback,

    summary:
      typeof result.summary === 'string'
        ? result.summary
        : '',

    categories: fallback.categories || []
  };
}

// Create a new resume analysis.
export async function createAnalysis(req, res, next) {
  try {
    const { resumeId, jobDescription, jobTitle, company } = req.body;

    if (!resumeId || !jobDescription?.trim()) {
      return res.status(400).json({
        message: 'Please upload a resume and enter a job description.'
      });
    }

    const resume = await Resume.findOne({
      _id: resumeId,
      user: req.user.id
    });

    if (!resume) {
      return res.status(404).json({
        message: 'Resume not found'
      });
    }

    // Extract the candidate name directly from resume text.
    const extractedCandidateName = extractCandidateName(resume.text);

    console.log('Extracted candidate name:', extractedCandidateName);

    const targetJob = jobTitle || 'Target role';

    // Keep the rule-based analyzer as a fallback.
    const fallback = analyzeResume(
      resume.text,
      jobDescription,
      targetJob
    );

    let result;
    let analysisSource = 'Rule-based';

    try {
      const geminiResult = await analyzeWithGemini(
        resume.text,
        jobDescription,
        targetJob
      );

      result = normalizeGeminiResult(geminiResult, fallback);

      // Prefer the name extracted directly from the resume.
      result.candidateName =
        extractedCandidateName || result.candidateName;

      analysisSource = 'Gemini';

    } catch (error) {
      console.error('Gemini analysis unavailable:', error.message);

      result = {
        ...fallback,

        partialSkills: (fallback.partialSkills || []).map(skill => ({
          skill,
          reason: 'Related skill evidence detected by the rule-based analyzer.'
        })),

        formattingFeedback: [
          'Detailed formatting analysis is unavailable in rule-based mode.'
        ],

        candidateName:
          extractedCandidateName ||
          fallback.candidateName ||
          'Not detected'
      };
    }

    const analysis = await Analysis.create({
      user: req.user.id,
      resume: resume.id,
      jobTitle: targetJob,
      company: company || '',
      ...result
    });

    res.status(201).json({
      analysis,
      analysisSource
    });

  } catch (error) {
    next(error);
  }
}

// List previous analyses.
export async function listAnalyses(req, res, next) {
  try {
    const analyses = await Analysis.find({
      user: req.user.id
    })
      .sort({ createdAt: -1 })
      .limit(50)
      .select('-__v');

    res.json({ analyses });

  } catch (error) {
    next(error);
  }
}

// Get a single analysis.
export async function getAnalysis(req, res, next) {
  try {
    const analysis = await Analysis.findOne({
      _id: req.params.id,
      user: req.user.id
    }).populate('resume', 'originalName');

    if (!analysis) {
      return res.status(404).json({
        message: 'Report not found'
      });
    }

    res.json({ analysis });

  } catch (error) {
    next(error);
  }
}

// Delete an analysis.
export async function deleteAnalysis(req, res, next) {
  try {
    const result = await Analysis.deleteOne({
      _id: req.params.id,
      user: req.user.id
    });

    if (!result.deletedCount) {
      return res.status(404).json({
        message: 'Report not found'
      });
    }

    res.json({
      message: 'Analysis deleted'
    });

  } catch (error) {
    next(error);
  }
}

// Download analysis as PDF.
export async function downloadAnalysisPDF(req, res, next) {
  try {
    const analysis = await Analysis.findOne({
      _id: req.params.id,
      user: req.user.id
    });

    if (!analysis) {
      return res.status(404).json({
        message: 'Report not found'
      });
    }

    const pdfBuffer = await generateAnalysisPDF(analysis);

    const filename = `AI-Resume-Analysis-${analysis._id}.pdf`;

    res.setHeader('Content-Type', 'application/pdf');

    res.setHeader(
      'Content-Disposition',
      `attachment; filename="${filename}"`
    );

    res.setHeader('Content-Length', pdfBuffer.length);

    return res.send(pdfBuffer);

  } catch (error) {
    next(error);
  }
}
