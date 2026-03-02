import { Router } from 'express';
import * as avaliacoesController from '../controllers/avaliacoesController.js';
import { authMiddleware } from '../middleware/auth.js';

const router = Router();

router.use(authMiddleware);
router.use((req, res, next) => {
  req.avaliacaoTipo = 'acompanhamento';
  next();
});

router.get('/', avaliacoesController.listar);
router.get('/:id', avaliacoesController.obter);
router.post('/', avaliacoesController.criar);
router.put('/:id', avaliacoesController.atualizar);
router.delete('/:id', avaliacoesController.excluir);

export default router;
