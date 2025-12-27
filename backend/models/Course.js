const mongoose = require('mongoose');

const LessonSchema = new mongoose.Schema({
  title: { type: String, required: true },
  videoUrl: { type: String }, // Private URL
  duration: String,
  isPreview: { type: Boolean, default: false } // If true, anyone can watch (like the play icon in your image)
});

const SectionSchema = new mongoose.Schema({
  sectionTitle: { type: String, required: true },
  lessons: [LessonSchema]
});

const CourseSchema = new mongoose.Schema({
  title: { type: String, required: true },
  description: { type: String, required: true },
  thumbnail: { type: String },
  demoVideoUrl: { type: String },
  price: { type: Number, required: true },
  
  // Fields for the UI in your image
  rating: { type: Number, default: 5.0 },
  numReviews: { type: Number, default: 0 },
  numLearners: { type: Number, default: 0 },
  instructor: {
    name: String,
    photo: String,
    title: String // e.g., "Tech Lead @ Meta"
  },

  // Structured content (Sections containing Lessons)
  sections: [SectionSchema] 
  
}, { timestamps: true });

module.exports = mongoose.model('Course', CourseSchema);