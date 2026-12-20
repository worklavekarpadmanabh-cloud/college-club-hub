import mongoose from 'mongoose';

const registrationSchema = new mongoose.Schema(
  {
    postId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Post',
      required: [true, 'Post reference is required'],
      index: true,
    },
    studentId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: [true, 'Student reference is required'],
      index: true,
    },
    kind: {
      type: String,
      enum: ['event_rsvp', 'interview_slot'],
      required: [true, 'Registration kind is required'],
    },
    status: {
      type: String,
      enum: ['registered', 'shortlisted', 'selected', 'rejected', 'cancelled'],
      default: 'registered',
      index: true,
    },
    note: {
      type: String,
      trim: true,
      maxlength: [400, 'Note cannot exceed 400 characters'],
      default: '',
    },
  },
  { timestamps: true }
);

// Prevent a student from submitting duplicate registrations for the same post
registrationSchema.index({ postId: 1, studentId: 1 }, { unique: true });

export const Registration = mongoose.model('Registration', registrationSchema);