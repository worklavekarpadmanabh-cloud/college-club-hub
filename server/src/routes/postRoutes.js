import { Router } from 'express';
import {
  createPost,
  getPostById,
  listPosts,
  updatePost,
} from '../controllers/postController.js';
import { requireAuth, requireRole } from '../middleware/authMiddleware.js';

const router = Router();

router.get('/', listPosts);
router.get('/:id', getPostById);
router.post('/', requireAuth, requireRole('club_admin'), createPost);
router.patch('/:id', requireAuth, requireRole('club_admin'), updatePost);

export default router;