import * as encaminhamentosRepo from '../repositories/encaminhamentosRepository.js';
import * as pessoasRepo from '../repositories/pessoasRepository.js';
import * as empresasRepo from '../repositories/empresasRepository.js';

function toFrontend(row) {
  if (!row) return null;
  return {
    id: row.id,
    pessoa_id: row.pessoa_id,
    pessoa_nome: row.pessoa_nome,
    empresa_id: row.empresa_id,
    empresa_nome: row.empresa_nome,
    empresa: row.empresa_nome,
    data_admissao: row.data_admissao ? row.data_admissao.toISOString().split('T')[0] : null,
    dataAdmissao: row.data_admissao ? row.data_admissao.toISOString().split('T')[0] : null,
    funcao: row.funcao,
    contato_rh: row.contato_rh,
    contatoRH: row.contato_rh,
    data_provavel_desligamento: row.data_provavel_desligamento ? row.data_provavel_desligamento.toISOString().split('T')[0] : null,
    provavelDataDesligamento: row.data_provavel_desligamento ? row.data_provavel_desligamento.toISOString().split('T')[0] : null,
    status: row.status,
    observacoes: row.observacoes,
    ano_referencia: row.ano_referencia,
    anoReferencia: row.ano_referencia,
  };
}

function fromFrontend(data) {
  return {
    pessoa_id: parseInt(data.pessoa_id, 10),
    empresa_id: parseInt(data.empresa_id, 10),
    data_admissao: data.data_admissao || data.dataAdmissao,
    funcao: data.funcao,
    contato_rh: data.contato_rh || data.contatoRH,
    data_provavel_desligamento: data.data_provavel_desligamento || data.provavelDataDesligamento,
    status: data.status || 'ativo',
    observacoes: data.observacoes,
    ano_referencia: data.ano_referencia || data.anoReferencia ? parseInt(data.ano_referencia || data.anoReferencia, 10) : null,
  };
}

// Lista agrupada por ano (compatível com estrutura antiga listaUsuariosEncaminhados)
export async function listar(req, res) {
  try {
    const rows = await encaminhamentosRepo.findAll();
    const porAno = {};
    rows.forEach(r => {
      const ano = r.ano_referencia || new Date().getFullYear();
      if (!porAno[ano]) porAno[ano] = { id: `ano-${ano}`, anoReferencia: ano, usuarios: [] };
      porAno[ano].usuarios.push({
        id: r.id,
        numero: String(porAno[ano].usuarios.length + 1).padStart(2, '0'),
        nome: r.pessoa_nome,
        dataAdmissao: r.data_admissao ? r.data_admissao.toISOString().split('T')[0] : null,
        empresa: r.empresa_nome,
        funcao: r.funcao,
        contatoRH: r.contato_rh,
        provavelDataDesligamento: r.data_provavel_desligamento ? r.data_provavel_desligamento.toISOString().split('T')[0] : null,
        pessoa_id: r.pessoa_id,
        empresa_id: r.empresa_id,
      });
    });
    const lista = Object.values(porAno).sort((a, b) => b.anoReferencia - a.anoReferencia);
    res.json(lista);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
}

export async function obter(req, res) {
  try {
    const row = await encaminhamentosRepo.findById(parseInt(req.params.id, 10));
    if (!row) return res.status(404).json({ error: 'Encaminhamento não encontrado' });
    res.json(toFrontend(row));
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
}

export async function criar(req, res) {
  try {
    const payload = fromFrontend(req.body);
    const pessoa = await pessoasRepo.findById(payload.pessoa_id);
    const empresa = await empresasRepo.findById(payload.empresa_id);
    if (!pessoa) return res.status(400).json({ error: 'Pessoa não encontrada' });
    if (!empresa) return res.status(400).json({ error: 'Empresa não encontrada' });
    const row = await encaminhamentosRepo.create(payload);
    const full = await encaminhamentosRepo.findById(row.id);
    res.status(201).json(toFrontend(full));
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
}

// Resolve nome -> pessoa_id e empresa -> empresa_id
async function resolvePessoaEmpresa(u) {
  let pessoa_id = u.pessoa_id ? parseInt(u.pessoa_id, 10) : null;
  let empresa_id = u.empresa_id ? parseInt(u.empresa_id, 10) : null;
  if ((!pessoa_id && u.nome) || (!empresa_id && u.empresa)) {
    const [pessoas, empresas] = await Promise.all([pessoasRepo.findAll(), empresasRepo.findAll()]);
    if (!pessoa_id && u.nome) {
      const p = pessoas.find(x => x.nome?.toLowerCase() === u.nome?.toLowerCase());
      if (p) pessoa_id = p.id;
    }
    if (!empresa_id && u.empresa) {
      const e = empresas.find(x =>
        (x.nome_fantasia?.toLowerCase() === u.empresa?.toLowerCase()) ||
        (x.razao_social?.toLowerCase() === u.empresa?.toLowerCase())
      );
      if (e) empresa_id = e.id;
    }
  }
  return { pessoa_id, empresa_id };
}

// Criar em lote (compatível com listaUsuariosEncaminhados antiga)
export async function criarLote(req, res) {
  try {
    const { id, anoReferencia, usuarios } = req.body;
    if (!usuarios || !Array.isArray(usuarios) || usuarios.length === 0) {
      return res.status(400).json({ error: 'Lista de usuários é obrigatória' });
    }
    const ano = anoReferencia ? parseInt(anoReferencia, 10) : new Date().getFullYear();
    const results = [];
    for (const u of usuarios) {
      const { pessoa_id, empresa_id } = await resolvePessoaEmpresa(u);
      if (!pessoa_id || !empresa_id) {
        return res.status(400).json({
          error: `Pessoa ou empresa não encontrada para: ${u.nome || '?'} / ${u.empresa || '?'}. Cadastre antes em Pessoas e Empresas.`
        });
      }
      const row = await encaminhamentosRepo.create({
        pessoa_id,
        empresa_id,
        data_admissao: u.dataAdmissao || u.data_admissao,
        funcao: u.funcao,
        contato_rh: u.contatoRH || u.contato_rh,
        data_provavel_desligamento: u.provavelDataDesligamento || u.data_provavel_desligamento,
        ano_referencia: ano,
      });
      results.push(row);
    }
    res.status(201).json(results.map(r => toFrontend(r)));
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
}

export async function atualizar(req, res) {
  try {
    const id = parseInt(req.params.id, 10);
    const payload = fromFrontend(req.body);
    const row = await encaminhamentosRepo.update(id, payload);
    if (!row) return res.status(404).json({ error: 'Encaminhamento não encontrado' });
    const full = await encaminhamentosRepo.findById(row.id);
    res.json(toFrontend(full));
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
}

export async function excluir(req, res) {
  try {
    const idParam = req.params.id;
    if (String(idParam).startsWith('ano-')) {
      const ano = parseInt(String(idParam).replace('ano-', ''), 10);
      if (!isNaN(ano)) {
        await encaminhamentosRepo.removeByAno(ano);
        return res.status(204).send();
      }
    }
    await encaminhamentosRepo.remove(parseInt(idParam, 10));
    res.status(204).send();
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
}

// PUT para lista (atualiza encaminhamentos por ano - deleta e recria)
export async function atualizarLista(req, res) {
  try {
    const { anoReferencia, usuarios } = req.body;
    const idParam = req.params.id;
    const ano = anoReferencia ? parseInt(anoReferencia, 10) : parseInt(String(idParam).replace('ano-', ''), 10) || new Date().getFullYear();
    if (!usuarios || !Array.isArray(usuarios)) {
      return res.status(400).json({ error: 'Lista de usuários é obrigatória' });
    }
    await encaminhamentosRepo.removeByAno(ano);
    const results = [];
    for (const u of usuarios) {
      const { pessoa_id, empresa_id } = await resolvePessoaEmpresa(u);
      if (!pessoa_id || !empresa_id) continue;
      const row = await encaminhamentosRepo.create({
        pessoa_id,
        empresa_id,
        data_admissao: u.dataAdmissao || u.data_admissao,
        funcao: u.funcao,
        contato_rh: u.contatoRH || u.contato_rh,
        data_provavel_desligamento: u.provavelDataDesligamento || u.data_provavel_desligamento,
        ano_referencia: ano,
      });
      results.push(row);
    }
    res.json(results.map(r => toFrontend(r)));
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
}
