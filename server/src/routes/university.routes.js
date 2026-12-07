import { Router } from 'express';
import { getUniversities } from '../controllers/university.controller.js';

const router = Router();

router.get('/', getUniversities);

export default router;
