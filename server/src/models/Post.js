import mongoose from 'mongoose';

const postSchema = new mongoose.Schema(
  {
    clubId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Club',
      required: [true, 'Club reference is required'],
      index: true,
    },
    createdBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: [true, 'Creator user reference is required'],
    },
    type: {
      type: String,
      enum: ['event', 'recruitment'],
      required: [true, 'Post type is required'],
      index: true,
    },
    title: {
      type: String,
      required: [true, 'Title is required'],
      trim: true,
      minlength: [3, 'Title must be at least 3 characters'],
      maxlength: [140, 'Title cannot exceed 140 characters'],
    },
    description: {
      type: String,
      required: [true, 'Description is required'],
      trim: true,
      maxlength: [2000, 'Description cannot exceed 2000 characters'],
    },
    deadline: {
      type: Date,
      required: [true, 'Registration deadline is required'],
    },
    status: {
      type: String,
      enum: ['draft', 'published', 'closed'],
      default: 'published',
      index: true,
    },
    // Event-specific fields
    eventDate: {
      type: Date,
    },
    venue: {
      type: String,
      trim: true,
      maxlength: [160, 'Venue cannot exceed 160 characters'],
    },
    maxSeats: {
      type: Number,
      min: [1, 'maxSeats must be at least 1'],
      default: null,
    },
    // Recruitment-specific fields
    roleTitle: {
      type: String,
      trim: true,
      maxlength: [120, 'Role title cannot exceed 120 characters'],
    },
    interviewWindow: {
      type: String,
      trim: true,
      maxlength: [240, 'Interview window cannot exceed 240 characters'],
    },
    eligibilityNotes: {
      type: String,
      trim: true,
      maxlength: [500, 'Eligibility notes cannot exceed 500 characters'],
      default: '',
    },
  },
  { timestamps: true }
);

postSchema.pre('validate', function validateByType() {
  if (this.type === 'event') {
    if (!this.eventDate) {
      this.invalidate('eventDate', 'Event date is required for event posts');
    }
    if (!this.venue || !this.venue.trim()) {
      this.invalidate('venue', 'Venue is required for event posts');
    }
  }

  if (this.type === 'recruitment') {
    if (!this.roleTitle || !this.roleTitle.trim()) {
      this.invalidate('roleTitle', 'Role title is required for recruitment posts');
    }
    if (!this.interviewWindow || !this.interviewWindow.trim()) {
      this.invalidate('interviewWindow', 'Interview window is required for recruitment posts');
    }
  }
});

postSchema.index({ status: 1, type: 1, deadline: 1 });

export const Post = mongoose.model('Post', postSchema);