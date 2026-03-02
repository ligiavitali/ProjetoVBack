import * as avaliacoesRepo from '../repositories/avaliacoesRepository.js';
import * as pessoasRepo from '../repositories/pessoasRepository.js';

const QUESTOES_TEXTO = [
  'Atende as regras.',
  'Socializa com o grupo.',
  'Isola-se do grupo.',
  'Possui tolerância a frustração.',
  'Respeita colegas e professores.',
  'Faz relatos fantasiosos.',
  'Concentra-se nas atividades.',
  'Tem iniciativa.',
  'Sonolência durante as atividades.',
  'Alterações intensas de humor.',
  'Oscilações repentinas de humor.',
  'Irrita-se com facilidade.',
  'Ansiedade.',
  'Escuta colegas.',
  'Segue orientação dos professores.',
  'Mantém-se em sala de aula.',
  'Desloca-se muito na sala.',
  'Fala demasiadamente.',
  'É pontual.',
  'É assíduo.',
  'Demonstra desejo de trabalhar.',
  'Apropria-se indevidamente do que não é seu.',
  'Hábito de banho diário.',
  'Hábito de escovação dental.',
  'Cuidado com aparência e uniforme.',
  'Autonomia nos hábitos de higiene.',
  'Oscilações de comportamento sem medicação.',
  'Possui acesso regular às medicações.',
  'Traz materiais organizados.',
  'Usa transporte coletivo.',
  'Tem iniciativa diante das atividades.',
  'Localiza-se no espaço da instituição.',
  'Situa-se nas trocas de sala e atividades.',
  'Interage par a par.',
  'Interage em grupo.',
  'Cria conflitos e intrigas.',
  'Promove harmonia.',
  'Faz intrigas entre colegas e professores.',
  'Interesse em atividades extraclasses.',
  'Família apoia a instituição.',
  'Família demonstra superproteção.',
  'Usuário traz relatos negativos da família.',
  'Usuário traz relatos positivos da família.',
  'Família incentiva autonomia.',
  'Família incentiva inserção no mercado.',
  'Traz documentos assinados pela família.',
];

function rowToFrontend(row) {
  if (!row) return null;
  const questoes = [];
  for (let i = 1; i <= 46; i++) {
    const key = `q${String(i).padStart(2, '0')}`;
    questoes.push({
      id: i,
      texto: QUESTOES_TEXTO[i - 1],
      resposta: row[key] || '',
    });
  }
  return {
    id: row.id,
    pessoa_id: row.pessoa_id,
    pessoa_nome: row.pessoa_nome,
    nome: row.pessoa_nome,
    data_avaliacao: row.data_avaliacao ? row.data_avaliacao.toISOString().split('T')[0] : null,
    tipo: row.tipo,
    professor_responsavel: row.professor_responsavel,
    observacoes: row.observacoes,
    situacoes_irritacao: row.situacoes_irritacao,
    formData: {
      nome: row.pessoa_nome,
      dataEntrada: row.data_avaliacao ? row.data_avaliacao.toISOString().split('T')[0] : null,
      dataAvaliacao: row.data_avaliacao ? row.data_avaliacao.toISOString().split('T')[0] : null,
      observacoes: row.observacoes,
      situacoesIrritacao: row.situacoes_irritacao,
      nomeAvaliador: row.professor_responsavel,
    },
    questoes,
  };
}

function fromFrontend(data, tipo = 'inicial') {
  const pessoa_id = data.pessoa_id || data.formData?.pessoa_id;
  const data_avaliacao = data.data_avaliacao || data.formData?.dataAvaliacao || data.formData?.dataEntrada;
  const professor_responsavel = data.professor_responsavel || data.formData?.nomeAvaliador;
  const observacoes = data.observacoes || data.formData?.observacoes;
  const situacoes_irritacao = data.situacoes_irritacao || data.formData?.situacoesIrritacao;

  const result = {
    pessoa_id: parseInt(pessoa_id, 10),
    data_avaliacao,
    tipo: data.tipo || tipo,
    professor_responsavel,
    observacoes,
    situacoes_irritacao,
  };
  if (data.questoes && Array.isArray(data.questoes)) {
    data.questoes.forEach((q, idx) => {
      const key = `q${String(idx + 1).padStart(2, '0')}`;
      result[key] = q.resposta || null;
    });
  }
  return result;
}

export async function listar(req, res) {
  try {
    const pessoa_id = req.query.pessoa_id ? parseInt(req.query.pessoa_id, 10) : null;
    const tipo = req.avaliacaoTipo || req.query.tipo || null;
    const rows = await avaliacoesRepo.findAll({ pessoa_id, tipo });
    res.json(rows.map(rowToFrontend));
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
}

export async function obter(req, res) {
  try {
    const row = await avaliacoesRepo.findById(parseInt(req.params.id, 10));
    if (!row) return res.status(404).json({ error: 'Avaliação não encontrada' });
    res.json(rowToFrontend(row));
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
}

export async function criar(req, res) {
  try {
    let payload = fromFrontend(req.body, req.avaliacaoTipo || 'inicial');
    if (!payload.pessoa_id) {
      const nome = req.body?.formData?.nome || req.body?.nome;
      if (nome) {
        const pessoas = await pessoasRepo.findAll();
        const match = pessoas.find(p => p.nome?.toLowerCase() === nome?.toLowerCase());
        if (match) payload = { ...payload, pessoa_id: match.id };
      }
    }
    const pessoa = await pessoasRepo.findById(payload.pessoa_id);
    if (!pessoa) return res.status(400).json({ error: 'Pessoa não encontrada' });
    const row = await avaliacoesRepo.create(payload);
    res.status(201).json(rowToFrontend(row));
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
}

export async function atualizar(req, res) {
  try {
    const id = parseInt(req.params.id, 10);
    const payload = fromFrontend(req.body);
    const row = await avaliacoesRepo.update(id, payload);
    if (!row) return res.status(404).json({ error: 'Avaliação não encontrada' });
    res.json(rowToFrontend(row));
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
}

export async function excluir(req, res) {
  try {
    await avaliacoesRepo.remove(parseInt(req.params.id, 10));
    res.status(204).send();
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
}
