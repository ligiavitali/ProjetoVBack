import pool from '../config/db.js';

const Q_COLS = Array.from({ length: 46 }, (_, i) => `q${String(i + 1).padStart(2, '0')}`).join(', ');
const Q_PLACEHOLDERS = Array.from({ length: 46 }, (_, i) => `$${i + 5}`).join(', ');

export async function findAll(opts = {}) {
  let query = `
    SELECT a.*, p.nome as pessoa_nome
    FROM avaliacoes a
    JOIN pessoas p ON p.id = a.pessoa_id
    ORDER BY a.data_avaliacao DESC, a.id DESC
  `;
  const params = [];
  const conditions = [];
  let i = 1;
  if (opts.pessoa_id) {
    params.push(opts.pessoa_id);
    conditions.push(`a.pessoa_id = $${i++}`);
  }
  if (opts.tipo) {
    params.push(opts.tipo);
    conditions.push(`a.tipo = $${i++}`);
  }
  if (conditions.length > 0) {
    query = `
      SELECT a.*, p.nome as pessoa_nome
      FROM avaliacoes a
      JOIN pessoas p ON p.id = a.pessoa_id
      WHERE ${conditions.join(' AND ')}
      ORDER BY a.data_avaliacao DESC, a.id DESC
    `;
  }
  const { rows } = await pool.query(query, params);
  return rows;
}

export async function findById(id) {
  const { rows } = await pool.query(
    `SELECT a.*, p.nome as pessoa_nome FROM avaliacoes a
     JOIN pessoas p ON p.id = a.pessoa_id WHERE a.id = $1`,
    [id]
  );
  return rows[0];
}

export async function create(data) {
  const qValues = [];
  for (let i = 1; i <= 46; i++) {
    const key = `q${String(i).padStart(2, '0')}`;
    qValues.push(data[key] || data.questoes?.[i - 1]?.resposta || null);
  }
  const { rows } = await pool.query(
    `INSERT INTO avaliacoes (pessoa_id, data_avaliacao, tipo, professor_responsavel, observacoes, situacoes_irritacao, ${Q_COLS})
     VALUES ($1, $2, $3, $4, $5, $6, ${Q_PLACEHOLDERS})
     RETURNING *`,
    [
      data.pessoa_id,
      data.data_avaliacao,
      data.tipo || 'inicial',
      data.professor_responsavel || null,
      data.observacoes || null,
      data.situacoes_irritacao || null,
      ...qValues,
    ]
  );
  return rows[0];
}

export async function update(id, data) {
  const setParts = ['pessoa_id = $2', 'data_avaliacao = $3', 'tipo = $4', 'professor_responsavel = $5', 'observacoes = $6', 'situacoes_irritacao = $7', 'updated_at = CURRENT_TIMESTAMP'];
  const vals = [id, data.pessoa_id, data.data_avaliacao, data.tipo || 'inicial', data.professor_responsavel, data.observacoes, data.situacoes_irritacao];
  let idx = 8;
  for (let i = 1; i <= 46; i++) {
    const key = `q${String(i).padStart(2, '0')}`;
    const val = data[key] ?? data.questoes?.[i - 1]?.resposta;
    setParts.push(`${key} = $${idx++}`);
    vals.push(val || null);
  }
  vals.push(id);
  const { rows } = await pool.query(
    `UPDATE avaliacoes SET ${setParts.join(', ')} WHERE id = $${idx} RETURNING *`,
    vals
  );
  return rows[0];
}

export async function remove(id) {
  await pool.query('DELETE FROM avaliacoes WHERE id = $1', [id]);
}
