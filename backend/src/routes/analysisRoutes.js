
import { Router } from 'express';
import auth from '../middleware/auth.js';

import {
  createAnalysis,
  listAnalyses,
  getAnalysis,
  deleteAnalysis,
  downloadAnalysisPDF
} from '../controllers/analysisController.js';

const router = Router();

router.use(auth);

router.get('/', listAnalyses);
router.post('/', createAnalysis);

// PDF download route
router.get('/:id/pdf', downloadAnalysisPDF);

router.get('/:id', getAnalysis);
router.delete('/:id', deleteAnalysis);

export default router;
