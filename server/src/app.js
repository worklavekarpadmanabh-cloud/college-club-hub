import cors from 'cors';
import express from 'express';
import { errorHandler } from './middleware/errorHandler.js';
import authRoutes from './routes/authRoutes.js';
import clubRoutes from './routes/clubRoutes.js';
import postRoutes from './routes/postRoutes.js';
import registrationRoutes from './routes/registrationRoutes.js';

export function createApp(clientOrigin = 'http://localhost:5173') {
  const app = express();

  app.use(cors({ origin: clientOrigin }));
  app.use(express.json({ limit: '256kb' }));

  app.get('/api/health', (req, res) => {
    res.json({ status: 'ok', service: 'college-club-hub-api' });
  });

  app.use('/api/auth', authRoutes);
  app.use('/api/clubs', clubRoutes);
  app.use('/api/posts', postRoutes);
  app.use('/api/registrations', registrationRoutes);

  app.use((req, res) => {
    res.status(404).json({ error: 'Route not found' });
  });

  app.use(errorHandler);
  return app;
}