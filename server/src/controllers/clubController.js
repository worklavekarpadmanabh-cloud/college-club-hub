import jwt from 'jsonwebtoken';
import { Club } from '../models/Club.js';
import { User } from '../models/User.js';

function signToken(user) {
  return jwt.sign(
    {
      role: user.role,
      clubId: user.clubId || null,
    },
    process.env.JWT_SECRET,
    {
      subject: String(user._id),
      expiresIn: '7d',
    }
  );
}

export async function listClubs(req, res, next) {
  try {
    const clubs = await Club.find()
      .populate('leadUserId', 'name email department year')
      .sort({ name: 1 })
      .lean();

    return res.json({ data: clubs, count: clubs.length });
  } catch (err) {
    return next(err);
  }
}

export async function createClub(req, res, next) {
  try {
    const { name, description, contactEmail } = req.body;

    if (!name || !contactEmail) {
      return res.status(422).json({
        error: 'Validation failed',
        details: ['name and contactEmail are required'],
      });
    }

    const existingClub = await Club.findOne({ leadUserId: req.user.id }).lean();
    if (existingClub) {
      return res.status(409).json({
        error: 'This club admin already manages a club',
        clubId: existingClub._id,
      });
    }

    const club = await Club.create({
      name: String(name).trim(),
      description: description ? String(description).trim() : '',
      contactEmail: String(contactEmail).trim().toLowerCase(),
      leadUserId: req.user.id,
    });

    const updatedUser = await User.findByIdAndUpdate(
      req.user.id,
      { clubId: club._id },
      { new: true }
    );

    const token = updatedUser ? signToken(updatedUser) : null;

    return res.status(201).json({
      data: club,
      token,
    });
  } catch (err) {
    return next(err);
  }
}