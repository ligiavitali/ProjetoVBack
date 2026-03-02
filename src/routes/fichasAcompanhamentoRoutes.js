import { Router } from 'express';
import * as fichasController from '../controllers/fichasAcompanhamentoController.js';
import { authMiddleware } from '../middleware/auth.js';

const router = Router();

router.use(authMiddleware);

router.get('/', fichasController.listar);
router.get('/:id', fichasController.obter);
router.post('/', fichasController.criar);
router.put('/:id', fichasController.atualizar);
router.delete('/:id', fichasController.excluir);

export default router;
