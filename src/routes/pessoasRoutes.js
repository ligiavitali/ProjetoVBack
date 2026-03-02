import { Router } from 'express';
import * as pessoasController from '../controllers/pessoasController.js';
import { authMiddleware } from '../middleware/auth.js';

const router = Router();

router.use(authMiddleware);

router.get('/', pessoasController.listar);
router.get('/:id', pessoasController.obter);
router.post('/', pessoasController.criar);
router.put('/:id', pessoasController.atualizar);
router.delete('/:id', pessoasController.excluir);

export default router;
