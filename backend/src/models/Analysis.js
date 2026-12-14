
import mongoose from 'mongoose';

const partialSkillSchema = new mongoose.Schema(
  {
    skill: { type: String, required: true },
    reason: { type: String, default: '' }
  },
  { _id: false }
);

const analysisSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true
    },

    resume: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Resume',
      required: true
    },

    candidateName: {
      type: String,
      default: 'Not detected'
    },

    jobTitle: String,
    company: String,

    overallScore: {
      type: Number,
      min: 0,
      max: 100,
      required: true
    },

    // Retained for compatibility with older reports.
    categories: [
      {
        name: String,
        score: Number,
        weight: Number,
        details: String
      }
    ],

    matchedSkills: {
      type: [String],
      default: []
    },

    partialSkills: {
      type: [partialSkillSchema],
      default: []
    },

    missingSkills: {
      type: [String],
      default: []
    },

    keywords: {
      type: [String],
      default: []
    },

    suggestions: {
      type: [String],
      default: []
    },

    formattingFeedback: {
      type: [String],
      default: []
    },

    summary: {
      type: String,
      default: ''
    }
  },
  { timestamps: true }
);

export default mongoose.model('Analysis', analysisSchema);
