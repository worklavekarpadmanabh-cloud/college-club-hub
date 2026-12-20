export function errorHandler(err, req, res, next) {
  // Invalid MongoDB ObjectId or bad field cast (e.g., /api/posts/123)
  if (err.name === 'CastError') {
    return res.status(400).json({ error: 'Invalid identifier or value format' });
  }

  // Unique index conflict (e.g., duplicate email or duplicate registration)
  if (err.code === 11000) {
    return res.status(409).json({ error: 'Duplicate record already exists' });
  }

  // Schema or validation errors
  if (err.name === 'ValidationError') {
    const details = Object.values(err.errors).map((e) => e.message);
    return res.status(422).json({ error: 'Validation failed', details });
  }

  console.error('[API Error]', err);
  return res.status(err.statusCode || 500).json({
    error: err.message || 'Internal server error',
  });
}