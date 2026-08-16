import { Router } from 'express';
import { REFINE_ACTION_IDS } from '@jd/shared';
import * as jobController from '../controllers/jobController.js';
import {
  validateGenerate,
  validateRefine,
  validateRegenerate,
  validateRegenerateSection,
} from '../validators/jobValidator.js';
import { aiRateLimiter } from '../middleware/rateLimiter.js';
import { asyncHandler } from '../utils/asyncHandler.js';

const router = Router();

// Every route below costs an AI call, so the tight limiter covers all of them.
router.use(aiRateLimiter);

router.post('/generate', validateGenerate, asyncHandler(jobController.generate));
router.post('/regenerate', validateRegenerate, asyncHandler(jobController.regenerate));
router.post(
  '/regenerate-section',
  validateRegenerateSection,
  asyncHandler(jobController.regenerateSection),
);

// improve, shorten, expand, make-professional, make-friendly.
// They differ only by prompt, so the routes are generated from the shared list.
for (const action of REFINE_ACTION_IDS) {
  router.post(`/${action}`, validateRefine, asyncHandler(jobController.refine(action)));
}

export default router;
