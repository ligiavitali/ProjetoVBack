import { Router } from 'express';
import * as empresasController from '../controllers/empresasController.js';
import { authMiddleware } from '../middleware/auth.js';

const router = Router();

router.use(authMiddleware);

router.get('/', empresasController.listar);
router.get('/:id', empresasController.obter);
router.post('/', empresasController.criar);
router.put('/:id', empresasController.atualizar);
router.delete('/:id', empresasController.excluir);

export default router;
