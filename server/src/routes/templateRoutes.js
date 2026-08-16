import { Router } from 'express';
import * as jobController from '../controllers/jobController.js';

const router = Router();

router.get('/', jobController.listTemplates);

export default router;
