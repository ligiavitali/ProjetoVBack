import pool from '../config/db.js';

export async function findByEmail(email) {
  const { rows } = await pool.query(
    'SELECT * FROM usuarios WHERE email = $1 AND ativo = true',
    [email]
  );
  return rows[0];
}

export async function findById(id) {
  const { rows } = await pool.query(
    'SELECT id, nome, email, nivel_acesso, ativo, created_at FROM usuarios WHERE id = $1',
    [id]
  );
  return rows[0];
}

export async function findByToken(token) {
  const { rows } = await pool.query(
    'SELECT * FROM usuarios WHERE token_recuperacao = $1 AND validade_token > NOW() AND ativo = true',
    [token]
  );
  return rows[0];
}

export async function create(data) {
  const { rows } = await pool.query(
    `INSERT INTO usuarios (nome, email, senha_hash, nivel_acesso)
     VALUES ($1, $2, $3, $4)
     RETURNING id, nome, email, nivel_acesso, ativo, created_at`,
    [data.nome, data.email, data.senha_hash, data.nivel_acesso || 'usuario']
  );
  return rows[0];
}

export async function update(id, data) {
  const fields = [];
  const values = [];
  let i = 1;
  if (data.nome !== undefined) { fields.push(`nome = $${i++}`); values.push(data.nome); }
  if (data.email !== undefined) { fields.push(`email = $${i++}`); values.push(data.email); }
  if (data.senha_hash !== undefined) { fields.push(`senha_hash = $${i++}`); values.push(data.senha_hash); }
  if (data.nivel_acesso !== undefined) { fields.push(`nivel_acesso = $${i++}`); values.push(data.nivel_acesso); }
  if (data.ativo !== undefined) { fields.push(`ativo = $${i++}`); values.push(data.ativo); }
  if (data.token_recuperacao !== undefined) { fields.push(`token_recuperacao = $${i++}`); values.push(data.token_recuperacao); }
  if (data.validade_token !== undefined) { fields.push(`validade_token = $${i++}`); values.push(data.validade_token); }
  if (fields.length === 0) return findById(id);
  fields.push(`updated_at = CURRENT_TIMESTAMP`);
  values.push(id);
  const { rows } = await pool.query(
    `UPDATE usuarios SET ${fields.join(', ')} WHERE id = $${i} RETURNING id, nome, email, nivel_acesso, ativo, created_at`,
    values
  );
  return rows[0];
}

export async function listAll() {
  const { rows } = await pool.query(
    'SELECT id, nome, email, nivel_acesso, ativo, created_at FROM usuarios ORDER BY nome'
  );
  return rows;
}
