import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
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

export async function register(req, res, next) {
  try {
    const { name, email, password, role, department, year } = req.body;

    if (!name || !email || !password) {
      return res.status(422).json({
        error: 'Validation failed',
        details: ['name, email, and password are required'],
      });
    }

    if (String(password).length < 6) {
      return res.status(422).json({
        error: 'Validation failed',
        details: ['password must be at least 6 characters'],
      });
    }

    // Prevent arbitrary privilege escalation on public signup; allow only student or club_admin
    const safeRole = role === 'club_admin' ? 'club_admin' : 'student';

    const passwordHash = await bcrypt.hash(String(password), 10);

    const user = await User.create({
      name: String(name).trim(),
      email: String(email).trim().toLowerCase(),
      passwordHash,
      role: safeRole,
      department: department ? String(department).trim() : '',
      year: year !== undefined && year !== '' ? Number(year) : undefined,
    });

    const token = signToken(user);

    return res.status(201).json({
      token,
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        role: user.role,
        department: user.department,
        year: user.year ?? null,
        clubId: user.clubId,
      },
    });
  } catch (err) {
    return next(err);
  }
}

export async function login(req, res, next) {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(422).json({
        error: 'Validation failed',
        details: ['email and password are required'],
      });
    }

    const user = await User.findOne({ email: String(email).trim().toLowerCase() }).select(
      '+passwordHash'
    );

    if (!user) {
      return res.status(401).json({ error: 'Invalid email or password' });
    }

    const matches = await bcrypt.compare(String(password), user.passwordHash);
    if (!matches) {
      return res.status(401).json({ error: 'Invalid email or password' });
    }

    const token = signToken(user);

    return res.json({
      token,
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        role: user.role,
        department: user.department,
        year: user.year ?? null,
        clubId: user.clubId,
      },
    });
  } catch (err) {
    return next(err);
  }
}

export async function getMe(req, res, next) {
  try {
    const user = await User.findById(req.user.id).lean();
    if (!user) {
      return res.status(404).json({ error: 'User not found' });
    }

    return res.json({
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        role: user.role,
        department: user.department,
        year: user.year ?? null,
        clubId: user.clubId || null,
      },
    });
  } catch (err) {
    return next(err);
  }
}