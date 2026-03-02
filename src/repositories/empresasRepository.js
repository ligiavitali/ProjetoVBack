import pool from '../config/db.js';

export async function findAll() {
  const { rows } = await pool.query(
    'SELECT * FROM empresas ORDER BY nome_fantasia, razao_social'
  );
  return rows;
}

export async function findById(id) {
  const { rows } = await pool.query('SELECT * FROM empresas WHERE id = $1', [id]);
  return rows[0];
}

export async function create(data) {
  const { rows } = await pool.query(
    `INSERT INTO empresas (nome_fantasia, razao_social, cnpj, endereco, telefone, contato_rh_nome, contato_rh_email)
     VALUES ($1, $2, $3, $4, $5, $6, $7)
     RETURNING *`,
    [
      data.nome_fantasia || null,
      data.razao_social || data.razaoSocial,
      data.cnpj || null,
      data.endereco || null,
      data.telefone || null,
      data.contato_rh_nome || null,
      data.contato_rh_email || data.email || null,
    ]
  );
  return rows[0];
}

export async function update(id, data) {
  const { rows } = await pool.query(
    `UPDATE empresas SET
      nome_fantasia = COALESCE($2, nome_fantasia),
      razao_social = COALESCE($3, razao_social),
      cnpj = COALESCE($4, cnpj),
      endereco = COALESCE($5, endereco),
      telefone = COALESCE($6, telefone),
      contato_rh_nome = COALESCE($7, contato_rh_nome),
      contato_rh_email = COALESCE($8, contato_rh_email),
      updated_at = CURRENT_TIMESTAMP
     WHERE id = $1 RETURNING *`,
    [
      id,
      data.nome_fantasia,
      data.razao_social,
      data.cnpj,
      data.endereco,
      data.telefone,
      data.contato_rh_nome,
      data.contato_rh_email,
    ]
  );
  return rows[0];
}

export async function remove(id) {
  await pool.query('DELETE FROM empresas WHERE id = $1', [id]);
}
