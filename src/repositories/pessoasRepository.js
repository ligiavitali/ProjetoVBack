import pool from '../config/db.js';

export async function findAll() {
  const { rows } = await pool.query(
    'SELECT * FROM pessoas ORDER BY nome'
  );
  return rows;
}

export async function findById(id) {
  const { rows } = await pool.query('SELECT * FROM pessoas WHERE id = $1', [id]);
  return rows[0];
}

export async function create(data) {
  const { rows } = await pool.query(
    `INSERT INTO pessoas (nome, data_nascimento, data_entrada, telefone, nome_responsavel, telefone_responsavel, usa_medicamento, info_medicamentos, status, email, cargo)
     VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11)
     RETURNING *`,
    [
      data.nome,
      data.data_nascimento || null,
      data.data_entrada || null,
      data.telefone || null,
      data.nome_responsavel || null,
      data.telefone_responsavel || null,
      data.usa_medicamento ?? false,
      data.info_medicamentos || null,
      data.status || 'ativo',
      data.email || null,
      data.cargo || null,
    ]
  );
  return rows[0];
}

export async function update(id, data) {
  const { rows } = await pool.query(
    `UPDATE pessoas SET
      nome = COALESCE($2, nome),
      data_nascimento = COALESCE($3, data_nascimento),
      data_entrada = COALESCE($4, data_entrada),
      telefone = COALESCE($5, telefone),
      nome_responsavel = COALESCE($6, nome_responsavel),
      telefone_responsavel = COALESCE($7, telefone_responsavel),
      usa_medicamento = COALESCE($8, usa_medicamento),
      info_medicamentos = COALESCE($9, info_medicamentos),
      status = COALESCE($10, status),
      email = COALESCE($11, email),
      cargo = COALESCE($12, cargo),
      updated_at = CURRENT_TIMESTAMP
     WHERE id = $1 RETURNING *`,
    [
      id,
      data.nome,
      data.data_nascimento,
      data.data_entrada,
      data.telefone,
      data.nome_responsavel,
      data.telefone_responsavel,
      data.usa_medicamento,
      data.info_medicamentos,
      data.status,
      data.email,
      data.cargo,
    ]
  );
  return rows[0];
}

export async function remove(id) {
  await pool.query('DELETE FROM pessoas WHERE id = $1', [id]);
}
