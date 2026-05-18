import { Router } from 'express';
import {
  deleteExperiment,
  duplicateExperiment,
  getExperimentById,
  getExperiments,
  saveExperiment,
  updateExperiment,
} from '../controllers/experimentController.js';
import { protect } from '../middleware/authMiddleware.js';

const router = Router();

router.use(protect);

router.post('/save', saveExperiment);
router.get('/', getExperiments);
router.get('/:id', getExperimentById);
router.put('/:id', updateExperiment);
router.post('/:id/duplicate', duplicateExperiment);
router.delete('/:id', deleteExperiment);

export default router;
