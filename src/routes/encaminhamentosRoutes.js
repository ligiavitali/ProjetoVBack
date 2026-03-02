import { Router } from 'express';
import * as encaminhamentosController from '../controllers/encaminhamentosController.js';
import { authMiddleware } from '../middleware/auth.js';

const router = Router();

router.use(authMiddleware);

router.get('/', encaminhamentosController.listar);
router.get('/:id', encaminhamentosController.obter);
router.post('/', (req, res, next) => {
  if (req.body?.usuarios && Array.isArray(req.body.usuarios)) {
    return encaminhamentosController.criarLote(req, res, next);
  }
  return encaminhamentosController.criar(req, res, next);
});
router.put('/:id', (req, res, next) => {
  if (req.body?.usuarios && Array.isArray(req.body.usuarios)) {
    return encaminhamentosController.atualizarLista(req, res, next);
  }
  return encaminhamentosController.atualizar(req, res, next);
});
router.delete('/:id', encaminhamentosController.excluir);

export default router;
