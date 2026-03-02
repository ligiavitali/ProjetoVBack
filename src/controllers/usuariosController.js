import * as usuariosService from '../services/usuariosService.js';

export async function listar(req, res) {
  try {
    const lista = await usuariosService.listar();
    res.json(lista);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
}

export async function obter(req, res) {
  try {
    const u = await usuariosService.obter(parseInt(req.params.id, 10));
    res.json(u);
  } catch (err) {
    res.status(404).json({ error: err.message });
  }
}

export async function criar(req, res) {
  try {
    const u = await usuariosService.criar(req.body);
    res.status(201).json(u);
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
}

export async function atualizar(req, res) {
  try {
    const id = parseInt(req.params.id, 10);
    const u = await usuariosService.atualizar(id, req.body, true);
    res.json(u);
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
}

export async function excluir(req, res) {
  try {
    await usuariosService.excluir(parseInt(req.params.id, 10));
    res.json({ message: 'Usuário inativado' });
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
}

export async function ativarInativar(req, res) {
  try {
    const id = parseInt(req.params.id, 10);
    const { ativo } = req.body;
    const u = await usuariosService.ativarInativar(id, ativo);
    res.json(u);
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
}

export async function resetarSenha(req, res) {
  try {
    const id = parseInt(req.params.id, 10);
    const { senha } = req.body;
    if (!senha) return res.status(400).json({ error: 'Senha é obrigatória' });
    await usuariosService.atualizar(id, { senha }, true);
    res.json({ message: 'Senha resetada com sucesso' });
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
}
