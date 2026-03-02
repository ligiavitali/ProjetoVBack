import { Router } from 'express';
import * as usuariosController from '../controllers/usuariosController.js';
import { authMiddleware } from '../middleware/auth.js';
import { requireAdmin } from '../middleware/roles.js';

const router = Router();

router.use(authMiddleware);
router.use(requireAdmin);

router.get('/', usuariosController.listar);
router.get('/:id', usuariosController.obter);
router.post('/', usuariosController.criar);
router.put('/:id', usuariosController.atualizar);
router.patch('/:id/ativo', usuariosController.ativarInativar);
router.post('/:id/resetar-senha', usuariosController.resetarSenha);
router.delete('/:id', usuariosController.excluir);

export default router;
