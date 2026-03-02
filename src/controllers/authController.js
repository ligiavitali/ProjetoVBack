import * as authService from '../services/authService.js';

export async function login(req, res) {
  try {
    const { email, senha } = req.body;
    if (!email || !senha) {
      return res.status(400).json({ error: 'Email e senha são obrigatórios' });
    }
    const result = await authService.login(email, senha);
    res.json(result);
  } catch (err) {
    res.status(401).json({ error: err.message });
  }
}

export async function solicitarRecuperacao(req, res) {
  try {
    const { email } = req.body;
    if (!email) {
      return res.status(400).json({ error: 'Email é obrigatório' });
    }
    await authService.solicitarRecuperacao(email);
    res.json({ message: 'Se o e-mail existir, você receberá instruções de recuperação.' });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
}

export async function recuperarSenha(req, res) {
  try {
    const { token } = req.query;
    const { novaSenha } = req.body;
    if (!token || !novaSenha) {
      return res.status(400).json({ error: 'Token e nova senha são obrigatórios' });
    }
    await authService.recuperarSenha(token, novaSenha);
    res.json({ message: 'Senha alterada com sucesso' });
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
}

export async function alterarSenha(req, res) {
  try {
    const { senhaAtual, novaSenha } = req.body;
    if (!senhaAtual || !novaSenha) {
      return res.status(400).json({ error: 'Senha atual e nova senha são obrigatórias' });
    }
    await authService.alterarSenha(req.user.id, senhaAtual, novaSenha);
    res.json({ message: 'Senha alterada com sucesso' });
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
}
