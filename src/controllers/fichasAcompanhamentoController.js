import * as fichasRepo from '../repositories/fichasAcompanhamentoRepository.js';
import * as pessoasRepo from '../repositories/pessoasRepository.js';
import * as empresasRepo from '../repositories/empresasRepository.js';

function toFrontend(row) {
  if (!row) return null;
  return {
    id: row.id,
    nome: row.pessoa_nome || '',
    pessoa_id: row.pessoa_id,
    empresa_id: row.empresa_id,
    empresa: row.empresa_nome || '',
    dataAdmissao: row.data_visita ? row.data_visita.toISOString().split('T')[0] : null,
    dataVisita: row.data_visita ? row.data_visita.toISOString().split('T')[0] : null,
    responsavelRH: row.contato_rh,
    contatoCom: row.contato_rh,
    contato_rh: row.contato_rh,
    parecerGeral: row.parecer_geral,
    parecer_geral: row.parecer_geral,
  };
}

async function resolveFromFrontend(data) {
  let pessoa_id = data.pessoa_id ? parseInt(data.pessoa_id, 10) : null;
  let empresa_id = data.empresa_id ? parseInt(data.empresa_id, 10) : null;
  if ((!pessoa_id && data.nome) || (!empresa_id && data.empresa)) {
    const [pessoas, empresas] = await Promise.all([pessoasRepo.findAll(), empresasRepo.findAll()]);
    if (!pessoa_id && data.nome) {
      const p = pessoas.find(x => x.nome?.toLowerCase() === data.nome?.toLowerCase());
      if (p) pessoa_id = p.id;
    }
    if (!empresa_id && data.empresa) {
      const e = empresas.find(x =>
        (x.nome_fantasia?.toLowerCase() === data.empresa?.toLowerCase()) ||
        (x.razao_social?.toLowerCase() === data.empresa?.toLowerCase())
      );
      if (e) empresa_id = e.id;
    }
  }
  return {
    pessoa_id,
    empresa_id,
    data_visita: data.dataVisita || data.data_visita || data.dataAdmissao,
    contato_rh: data.contato_rh || data.responsavelRH || data.contatoCom,
    parecer_geral: data.parecerGeral || data.parecer_geral,
  };
}

export async function listar(req, res) {
  try {
    const rows = await fichasRepo.findAll();
    res.json(rows.map(toFrontend));
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
}

export async function obter(req, res) {
  try {
    const row = await fichasRepo.findById(parseInt(req.params.id, 10));
    if (!row) return res.status(404).json({ error: 'Ficha não encontrada' });
    res.json(toFrontend(row));
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
}

export async function criar(req, res) {
  try {
    const payload = fromFrontend(req.body);
    if (!payload.data_visita) {
      return res.status(400).json({ error: 'Data da visita é obrigatória' });
    }
    const row = await fichasRepo.create(payload);
    const full = await fichasRepo.findById(row.id);
    res.status(201).json(toFrontend(full));
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
}

export async function atualizar(req, res) {
  try {
    const id = parseInt(req.params.id, 10);
    const payload = await resolveFromFrontend(req.body);
    const row = await fichasRepo.update(id, payload);
    if (!row) return res.status(404).json({ error: 'Ficha não encontrada' });
    const full = await fichasRepo.findById(row.id);
    res.json(toFrontend(full));
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
}

export async function excluir(req, res) {
  try {
    await fichasRepo.remove(parseInt(req.params.id, 10));
    res.status(204).send();
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
}
