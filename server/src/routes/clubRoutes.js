import { Router } from 'express';
import { createClub, listClubs } from '../controllers/clubController.js';
import { requireAuth, requireRole } from '../middleware/authMiddleware.js';

const router = Router();

router.get('/', listClubs);
router.post('/', requireAuth, requireRole('club_admin'), createClub);

export default router;