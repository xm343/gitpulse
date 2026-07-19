import { Router } from 'express';
import {
  fullAnalysis,
  getRepos,
  getSecurity,
  getLanguages,
  getCommits,
  getProductivity,
  getSummary
} from '../controllers/analysisController.js';

const router = Router();

router.get('/analyze/:username', fullAnalysis);
router.get('/repos/:username', getRepos);
router.get('/security/:username', getSecurity);
router.get('/languages/:username', getLanguages);
router.get('/commits/:username', getCommits);
router.get('/productivity/:username', getProductivity);
router.get('/summary/:username', getSummary);

export default router;
