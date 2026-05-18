import { Router } from 'express';
import {
  createRoom,
  deleteRoom,
  getRoom,
  joinRoom,
} from '../controllers/roomController.js';
import { protect } from '../middleware/authMiddleware.js';

const router = Router();

router.use(protect);

router.post('/create', createRoom);
router.post('/join', joinRoom);
router.delete('/:id', deleteRoom);
router.get('/:roomCode', getRoom);

export default router;
