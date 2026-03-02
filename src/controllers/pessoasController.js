import * as pessoasRepo from '../repositories/pessoasRepository.js';

function toFrontend(row) {
  if (!row) return null;
  return {
    id: row.id,
    nome: row.nome,
    email: row.email,
    telefone: row.telefone,
    cargo: row.cargo,
    dataIngresso: row.data_entrada ? row.data_entrada.toISOString().split('T')[0] : null,
    data_nascimento: row.data_nascimento ? row.data_nascimento.toISOString().split('T')[0] : null,
    data_entrada: row.data_entrada ? row.data_entrada.toISOString().split('T')[0] : null,
    nome_responsavel: row.nome_responsavel,
    telefone_responsavel: row.telefone_responsavel,
    usa_medicamento: row.usa_medicamento,
    info_medicamentos: row.info_medicamentos,
    status: row.status,
  };
}

function fromFrontend(data) {
  return {
    nome: data.nome,
    email: data.email,
    telefone: data.telefone,
    cargo: data.cargo,
    data_entrada: data.dataIngresso || data.data_entrada,
    data_nascimento: data.data_nascimento,
    nome_responsavel: data.nome_responsavel,
    telefone_responsavel: data.telefone_responsavel,
    usa_medicamento: data.usa_medicamento,
    info_medicamentos: data.info_medicamentos,
    status: data.status,
  };
}

export async function listar(req, res) {
  try {
    const rows = await pessoasRepo.findAll();
    res.json(rows.map(toFrontend));
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
}

export async function obter(req, res) {
  try {
    const row = await pessoasRepo.findById(parseInt(req.params.id, 10));
    if (!row) return res.status(404).json({ error: 'Pessoa não encontrada' });
    res.json(toFrontend(row));
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
}

export async function criar(req, res) {
  try {
    const row = await pessoasRepo.create(fromFrontend(req.body));
    res.status(201).json(toFrontend(row));
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
}

export async function atualizar(req, res) {
  try {
    const id = parseInt(req.params.id, 10);
    const row = await pessoasRepo.update(id, fromFrontend(req.body));
    if (!row) return res.status(404).json({ error: 'Pessoa não encontrada' });
    res.json(toFrontend(row));
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
}

export async function excluir(req, res) {
  try {
    await pessoasRepo.remove(parseInt(req.params.id, 10));
    res.status(204).send();
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
}
