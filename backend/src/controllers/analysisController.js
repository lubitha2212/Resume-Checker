import Analysis from '../models/Analysis.js';
import Resume from '../models/Resume.js';
import { analyzeResume } from '../services/analyzer.js';
export async function createAnalysis(req, res, next) {
  try {
    const { resumeId, jobDescription, jobTitle, company } = req.body;
    
    console.log('ANALYSIS REQUEST:', req.body);

    if (!resumeId || !jobDescription?.trim()) {
       return res.status(400).json({
         message: 'Please upload a resume and enter a job description.'
    });
    }



    //if (!resumeId || !jobDescription || jobDescription.trim().length < 50) 
      //return res.status(400).json({ message: 'Select a resume and enter a job description of at least 50 characters' });
    const resume = await Resume.findOne({ _id: resumeId, user: req.user.id });
    if (!resume) return res.status(404).json({ message: 'Resume not found' });
    const result = analyzeResume(resume.text, jobDescription, jobTitle || 'Target role');
    const analysis = await Analysis.create({ user: req.user.id, resume: resume.id, jobTitle: jobTitle || 'Target role', company: company || '', ...result });
    res.status(201).json({ analysis });
  } catch (e) { next(e); }
}
export async function listAnalyses(req, res, next) {
  try {
    const analyses = await Analysis.find({ user: req.user.id }).sort({ createdAt: -1 }).limit(50).select('-__v');
    res.json({ analyses });
  } catch (e) { next(e); }
}
export async function getAnalysis(req, res, next) {
  try {
    const analysis = await Analysis.findOne({ _id: req.params.id, user: req.user.id }).populate('resume', 'originalName');
    if (!analysis) return res.status(404).json({ message: 'Report not found' });
    res.json({ analysis });
  } catch (e) { next(e); }
}
export async function deleteAnalysis(req, res, next) {
  try {
    const result = await Analysis.deleteOne({ _id: req.params.id, user: req.user.id });
    if (!result.deletedCount) return res.status(404).json({ message: 'Report not found' });
    res.json({ message: 'Analysis deleted' });
  } catch (e) { next(e); }
}
