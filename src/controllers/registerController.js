import * as usuariosService from '../services/usuariosService.js';

export async function register(req, res) {
  try {
    const { nome, email, senha } = req.body;
    if (!nome || !email || !senha) {
      return res.status(400).json({ error: 'Nome, email e senha são obrigatórios' });
    }
    const u = await usuariosService.criar({
      nome,
      email,
      senha,
      nivel_acesso: 'usuario',
    });
    res.status(201).json({
      id: u.id,
      nome: u.nome,
      email: u.email,
      nivel_acesso: u.nivel_acesso,
      message: 'Conta criada com sucesso. Faça login.',
    });
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
}
