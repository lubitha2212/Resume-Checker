import Resume from '../models/Resume.js';
import { extractResumeText } from '../services/resumeParser.js';
export async function uploadResume(req, res, next) {
  try {
    if (!req.file) return res.status(400).json({ message: 'Choose a PDF or DOCX file' });
    const text = await extractResumeText(req.file);
    const resume = await Resume.create({ user: req.user.id, originalName: req.file.originalname, mimeType: req.file.mimetype, text });
    res.status(201).json({ resume: { _id: resume.id, originalName: resume.originalName, text: resume.text, createdAt: resume.createdAt } });
  } catch (e) { next(e); }
}
