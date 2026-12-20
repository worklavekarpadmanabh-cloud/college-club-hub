import mongoose from 'mongoose';
import { Post } from '../models/Post.js';
import { Registration } from '../models/Registration.js';
import { User } from '../models/User.js';

const ALLOWED_ADMIN_STATUSES = new Set([
  'registered',
  'shortlisted',
  'selected',
  'rejected',
]);

export async function createRegistration(req, res, next) {
  try {
    const { postId, note } = req.body;

    if (!postId || !mongoose.Types.ObjectId.isValid(postId)) {
      return res.status(400).json({ error: 'Valid postId is required' });
    }

    const post = await Post.findById(postId).lean();
    if (!post) {
      return res.status(404).json({ error: 'Post not found' });
    }

    if (post.status !== 'published') {
      return res.status(400).json({ error: 'Registrations are not open for this post' });
    }

    if (new Date(post.deadline).getTime() < Date.now()) {
      return res.status(400).json({ error: 'Registration deadline has passed' });
    }

    if (post.type === 'event' && post.maxSeats) {
      const activeCount = await Registration.countDocuments({
        postId: post._id,
        status: { $ne: 'cancelled' },
      });

      if (activeCount >= post.maxSeats) {
        return res.status(409).json({ error: 'Event seat capacity is full' });
      }
    }

    const kind = post.type === 'recruitment' ? 'interview_slot' : 'event_rsvp';

    const registration = await Registration.create({
      postId: post._id,
      studentId: req.user.id,
      kind,
      note: note ? String(note).trim() : '',
    });

    return res.status(201).json({ data: registration });
  } catch (err) {
    return next(err);
  }
}

export async function getMyRegistrations(req, res, next) {
  try {
    const registrations = await Registration.find({ studentId: req.user.id })
      .populate({
        path: 'postId',
        select: 'type title deadline eventDate venue roleTitle interviewWindow status clubId',
        populate: { path: 'clubId', select: 'name contactEmail' },
      })
      .sort({ createdAt: -1 })
      .lean();

    return res.json({ data: registrations, count: registrations.length });
  } catch (err) {
    return next(err);
  }
}

export async function getPostRegistrations(req, res, next) {
  try {
    const { postId } = req.params;
    if (!mongoose.Types.ObjectId.isValid(postId)) {
      return res.status(400).json({ error: 'Invalid post ID format' });
    }

    const post = await Post.findById(postId).lean();
    if (!post) {
      return res.status(404).json({ error: 'Post not found' });
    }

    const adminUser = await User.findById(req.user.id).lean();
    if (!adminUser?.clubId || String(post.clubId) !== String(adminUser.clubId)) {
      return res.status(403).json({ error: 'You can only view registrations for your club posts' });
    }

    const registrations = await Registration.find({ postId: post._id })
      .populate('studentId', 'name email department year')
      .sort({ createdAt: -1 })
      .lean();

    return res.json({ data: registrations, count: registrations.length });
  } catch (err) {
    return next(err);
  }
}

export async function updateRegistrationStatus(req, res, next) {
  try {
    const { id } = req.params;
    const { status } = req.body;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({ error: 'Invalid registration ID format' });
    }

    if (!ALLOWED_ADMIN_STATUSES.has(status)) {
      return res.status(422).json({
        error: 'Validation failed',
        details: ['status must be one of: registered, shortlisted, selected, rejected'],
      });
    }

    const registration = await Registration.findById(id);
    if (!registration) {
      return res.status(404).json({ error: 'Registration not found' });
    }

    const post = await Post.findById(registration.postId).lean();
    const adminUser = await User.findById(req.user.id).lean();

    if (!post || !adminUser?.clubId || String(post.clubId) !== String(adminUser.clubId)) {
      return res.status(403).json({ error: 'You can only update registrations for your club posts' });
    }

    registration.status = status;
    await registration.save();

    return res.json({ data: registration });
  } catch (err) {
    return next(err);
  }
}

export async function cancelMyRegistration(req, res, next) {
  try {
    const { id } = req.params;
    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({ error: 'Invalid registration ID format' });
    }

    const registration = await Registration.findById(id);
    if (!registration) {
      return res.status(404).json({ error: 'Registration not found' });
    }

    if (String(registration.studentId) !== String(req.user.id)) {
      return res.status(403).json({ error: 'You can only cancel your own registration' });
    }

    registration.status = 'cancelled';
    await registration.save();

    return res.json({ data: registration });
  } catch (err) {
    return next(err);
  }
}