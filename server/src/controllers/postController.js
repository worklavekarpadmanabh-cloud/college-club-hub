import mongoose from 'mongoose';
import { Post } from '../models/Post.js';
import { User } from '../models/User.js';

function escapeRegex(text) {
  return text.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

export async function listPosts(req, res, next) {
  try {
    const { type, clubId, status = 'published', q } = req.query;
    const filter = {};

    if (status && status !== 'all') {
      filter.status = status;
    }
    if (type && type !== 'all') {
      filter.type = type;
    }
    if (clubId && mongoose.Types.ObjectId.isValid(clubId)) {
      filter.clubId = clubId;
    }
    if (q && String(q).trim()) {
      const regex = new RegExp(escapeRegex(String(q).trim()), 'i');
      filter.$or = [{ title: regex }, { description: regex }, { roleTitle: regex }];
    }

    const posts = await Post.find(filter)
      .populate('clubId', 'name contactEmail')
      .sort({ deadline: 1, createdAt: -1 })
      .lean();

    return res.json({ data: posts, count: posts.length });
  } catch (err) {
    return next(err);
  }
}

export async function getPostById(req, res, next) {
  try {
    if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
      return res.status(400).json({ error: 'Invalid post ID format' });
    }

    const post = await Post.findById(req.params.id)
      .populate('clubId', 'name description contactEmail')
      .lean();

    if (!post) {
      return res.status(404).json({ error: 'Post not found' });
    }

    return res.json({ data: post });
  } catch (err) {
    return next(err);
  }
}

export async function createPost(req, res, next) {
  try {
    const adminUser = await User.findById(req.user.id).lean();
    if (!adminUser || !adminUser.clubId) {
      return res.status(403).json({
        error: 'Create your club first before publishing events or recruitment drives',
      });
    }

    const {
      type,
      title,
      description,
      deadline,
      status,
      eventDate,
      venue,
      maxSeats,
      roleTitle,
      interviewWindow,
      eligibilityNotes,
    } = req.body;

    const post = await Post.create({
      clubId: adminUser.clubId,
      createdBy: req.user.id,
      type,
      title,
      description,
      deadline,
      status: status || 'published',
      eventDate: type === 'event' ? eventDate : undefined,
      venue: type === 'event' ? venue : undefined,
      maxSeats:
        type === 'event' && maxSeats !== undefined && maxSeats !== ''
          ? Number(maxSeats)
          : null,
      roleTitle: type === 'recruitment' ? roleTitle : undefined,
      interviewWindow: type === 'recruitment' ? interviewWindow : undefined,
      eligibilityNotes: type === 'recruitment' ? eligibilityNotes || '' : '',
    });

    return res.status(201).json({ data: post });
  } catch (err) {
    return next(err);
  }
}

export async function updatePost(req, res, next) {
  try {
    if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
      return res.status(400).json({ error: 'Invalid post ID format' });
    }

    const post = await Post.findById(req.params.id);
    if (!post) {
      return res.status(404).json({ error: 'Post not found' });
    }

    const adminUser = await User.findById(req.user.id).lean();
    if (!adminUser?.clubId || String(post.clubId) !== String(adminUser.clubId)) {
      return res.status(403).json({ error: 'You can only update your own club posts' });
    }

    const allowed = [
      'title',
      'description',
      'deadline',
      'status',
      'eventDate',
      'venue',
      'maxSeats',
      'roleTitle',
      'interviewWindow',
      'eligibilityNotes',
    ];

    for (const key of allowed) {
      if (req.body[key] !== undefined) {
        post[key] = req.body[key];
      }
    }

    const saved = await post.save();
    return res.json({ data: saved });
  } catch (err) {
    return next(err);
  }
}