import pool from '../config/db.js';

export async function findAll(opts = {}) {
  let query = `
    SELECT e.*, p.nome as pessoa_nome, emp.nome_fantasia as empresa_nome
    FROM encaminhamentos e
    JOIN pessoas p ON p.id = e.pessoa_id
    JOIN empresas emp ON emp.id = e.empresa_id
    ORDER BY e.data_admissao DESC, e.id DESC
  `;
  const params = [];
  if (opts.pessoa_id) {
    params.push(opts.pessoa_id);
    query = `
      SELECT e.*, p.nome as pessoa_nome, emp.nome_fantasia as empresa_nome
      FROM encaminhamentos e
      JOIN pessoas p ON p.id = e.pessoa_id
      JOIN empresas emp ON emp.id = e.empresa_id
      WHERE e.pessoa_id = $1
      ORDER BY e.data_admissao DESC, e.id DESC
    `;
  } else if (opts.ano_referencia) {
    params.push(opts.ano_referencia);
    query = `
      SELECT e.*, p.nome as pessoa_nome, emp.nome_fantasia as empresa_nome
      FROM encaminhamentos e
      JOIN pessoas p ON p.id = e.pessoa_id
      JOIN empresas emp ON emp.id = e.empresa_id
      WHERE e.ano_referencia = $1
      ORDER BY e.data_admissao DESC, e.id DESC
    `;
  }
  const { rows } = await pool.query(query, params);
  return rows;
}

export async function findById(id) {
  const { rows } = await pool.query(
    `SELECT e.*, p.nome as pessoa_nome, emp.nome_fantasia as empresa_nome
     FROM encaminhamentos e
     JOIN pessoas p ON p.id = e.pessoa_id
     JOIN empresas emp ON emp.id = e.empresa_id
     WHERE e.id = $1`,
    [id]
  );
  return rows[0];
}

export async function create(data) {
  const { rows } = await pool.query(
    `INSERT INTO encaminhamentos (pessoa_id, empresa_id, data_admissao, funcao, contato_rh, data_provavel_desligamento, status, observacoes, ano_referencia)
     VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9)
     RETURNING *`,
    [
      data.pessoa_id,
      data.empresa_id,
      data.data_admissao,
      data.funcao || null,
      data.contato_rh || null,
      data.data_provavel_desligamento || null,
      data.status || 'ativo',
      data.observacoes || null,
      data.ano_referencia || null,
    ]
  );
  return rows[0];
}

export async function update(id, data) {
  const { rows } = await pool.query(
    `UPDATE encaminhamentos SET
      pessoa_id = COALESCE($2, pessoa_id),
      empresa_id = COALESCE($3, empresa_id),
      data_admissao = COALESCE($4, data_admissao),
      funcao = COALESCE($5, funcao),
      contato_rh = COALESCE($6, contato_rh),
      data_provavel_desligamento = COALESCE($7, data_provavel_desligamento),
      status = COALESCE($8, status),
      observacoes = COALESCE($9, observacoes),
      ano_referencia = COALESCE($10, ano_referencia),
      updated_at = CURRENT_TIMESTAMP
     WHERE id = $1 RETURNING *`,
    [
      id,
      data.pessoa_id,
      data.empresa_id,
      data.data_admissao,
      data.funcao,
      data.contato_rh,
      data.data_provavel_desligamento,
      data.status,
      data.observacoes,
      data.ano_referencia,
    ]
  );
  return rows[0];
}

export async function remove(id) {
  await pool.query('DELETE FROM encaminhamentos WHERE id = $1', [id]);
}

export async function removeByAno(ano) {
  await pool.query('DELETE FROM encaminhamentos WHERE ano_referencia = $1', [ano]);
}
