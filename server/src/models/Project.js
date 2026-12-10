import mongoose from 'mongoose';
import {
  PROJECT_CATEGORY_VALUES,
  CASE_STUDY_TYPES,
  CASE_STUDY_TYPE_VALUES,
} from '@vignak/shared';

const projectSchema = new mongoose.Schema(
  {
    title: { type: String, required: true, trim: true, maxlength: 200 },
    slug: { type: String, required: true, unique: true, lowercase: true, trim: true },
    category: { type: String, required: true, enum: PROJECT_CATEGORY_VALUES, index: true },
    projectType: {
      type: String,
      enum: CASE_STUDY_TYPE_VALUES,
      default: CASE_STUDY_TYPES.CLIENT_CASE_STUDY,
      index: true,
    },
    client: { type: String, trim: true, maxlength: 160 },
    industry: { type: String, trim: true, maxlength: 120 },
    duration: { type: String, trim: true, maxlength: 80 },
    description: { type: String, required: true, maxlength: 5000 },
    challenge: { type: String, maxlength: 5000 },
    solution: { type: String, maxlength: 5000 },
    technologies: [{ type: String, trim: true }],
    deliverables: [{ type: String, trim: true, maxlength: 200 }],
    results: { type: String, maxlength: 5000 },
    testimonial: {
      quote: { type: String, trim: true, maxlength: 1200 },
      author: { type: String, trim: true, maxlength: 120 },
      role: { type: String, trim: true, maxlength: 120 },
      approved: { type: Boolean, default: false },
    },
    images: [{ type: String }],
    externalUrl: { type: String, trim: true },
    published: { type: Boolean, default: false, index: true },
    featured: { type: Boolean, default: false },
    archived: { type: Boolean, default: false, index: true },
  },
  { timestamps: true },
);

projectSchema.index({ title: 'text', client: 'text', industry: 'text', description: 'text' });
projectSchema.index({ published: 1, archived: 1, featured: 1 });
projectSchema.index({ published: 1, archived: 1, createdAt: -1 });

export const Project = mongoose.model('Project', projectSchema);
