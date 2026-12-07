import mongoose from 'mongoose';
const analysisSchema = new mongoose.Schema({
  user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
  resume: { type: mongoose.Schema.Types.ObjectId, ref: 'Resume', required: true },
  candidateName: String,
  jobTitle: String,
  company: String,
  overallScore: Number,
  categories: [{ name: String, score: Number, weight: Number, details: String }],
  matchedSkills: [String],
  missingSkills: [String],
  partialSkills: [String],
  keywords: [String],
  suggestions: [String],
  summary: String
}, { timestamps: true });
export default mongoose.model('Analysis', analysisSchema);
