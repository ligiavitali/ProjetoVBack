import { Router } from 'express';
import * as registerController from '../controllers/registerController.js';

const router = Router();

router.post('/', registerController.register);

export default router;
