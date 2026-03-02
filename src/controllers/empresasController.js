import * as empresasRepo from '../repositories/empresasRepository.js';

function toFrontend(row) {
  if (!row) return null;
  return {
    id: row.id,
    nome_fantasia: row.nome_fantasia,
    razaoSocial: row.razao_social,
    razao_social: row.razao_social,
    cnpj: row.cnpj,
    endereco: row.endereco,
    telefone: row.telefone,
    email: row.contato_rh_email,
    contato_rh_nome: row.contato_rh_nome,
    contato_rh_email: row.contato_rh_email,
  };
}

function fromFrontend(data) {
  return {
    nome_fantasia: data.nome_fantasia,
    razaoSocial: data.razaoSocial,
    razao_social: data.razaoSocial || data.razao_social,
    cnpj: data.cnpj,
    endereco: data.endereco,
    telefone: data.telefone,
    email: data.email,
    contato_rh_email: data.email || data.contato_rh_email,
    contato_rh_nome: data.contato_rh_nome,
  };
}

export async function listar(req, res) {
  try {
    const rows = await empresasRepo.findAll();
    res.json(rows.map(toFrontend));
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
}

export async function obter(req, res) {
  try {
    const row = await empresasRepo.findById(parseInt(req.params.id, 10));
    if (!row) return res.status(404).json({ error: 'Empresa não encontrada' });
    res.json(toFrontend(row));
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
}

export async function criar(req, res) {
  try {
    const row = await empresasRepo.create(fromFrontend(req.body));
    res.status(201).json(toFrontend(row));
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
}

export async function atualizar(req, res) {
  try {
    const id = parseInt(req.params.id, 10);
    const row = await empresasRepo.update(id, fromFrontend(req.body));
    if (!row) return res.status(404).json({ error: 'Empresa não encontrada' });
    res.json(toFrontend(row));
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
}

export async function excluir(req, res) {
  try {
    await empresasRepo.remove(parseInt(req.params.id, 10));
    res.status(204).send();
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
}
