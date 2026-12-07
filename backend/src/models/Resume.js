import mongoose from 'mongoose';
const resumeSchema = new mongoose.Schema({
  user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
  originalName: { type: String, required: true },
  mimeType: { type: String, required: true },
  text: { type: String, required: true },
  extractedAt: { type: Date, default: Date.now }
}, { timestamps: true });
export default mongoose.model('Resume', resumeSchema);
