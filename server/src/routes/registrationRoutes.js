import { Router } from 'express';
import {
  cancelMyRegistration,
  createRegistration,
  getMyRegistrations,
  getPostRegistrations,
  updateRegistrationStatus,
} from '../controllers/registrationController.js';
import { requireAuth, requireRole } from '../middleware/authMiddleware.js';

const router = Router();

router.post('/', requireAuth, requireRole('student'), createRegistration);
router.get('/me', requireAuth, requireRole('student'), getMyRegistrations);
router.patch('/:id/cancel', requireAuth, requireRole('student'), cancelMyRegistration);

router.get('/post/:postId', requireAuth, requireRole('club_admin'), getPostRegistrations);
router.patch('/:id/status', requireAuth, requireRole('club_admin'), updateRegistrationStatus);

export default router;