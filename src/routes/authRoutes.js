import { Router } from 'express';
import * as authController from '../controllers/authController.js';
import { authMiddleware } from '../middleware/auth.js';

const router = Router();

router.post('/login', authController.login);
router.post('/recuperar-senha', authController.solicitarRecuperacao);
router.post('/recuperar', authController.recuperarSenha); // POST /recuperar?token=xxx + body: { novaSenha }
router.post('/alterar-senha', authMiddleware, authController.alterarSenha);

export default router;
