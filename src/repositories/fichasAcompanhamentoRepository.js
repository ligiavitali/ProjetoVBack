import pool from '../config/db.js';

export async function findAll() {
  const { rows } = await pool.query(`
    SELECT f.*, p.nome as pessoa_nome, e.nome_fantasia as empresa_nome
    FROM fichas_acompanhamento f
    LEFT JOIN pessoas p ON p.id = f.pessoa_id
    LEFT JOIN empresas e ON e.id = f.empresa_id
    ORDER BY f.data_visita DESC, f.id DESC
  `);
  return rows;
}

export async function findById(id) {
  const { rows } = await pool.query(
    `SELECT f.*, p.nome as pessoa_nome, e.nome_fantasia as empresa_nome
     FROM fichas_acompanhamento f
     LEFT JOIN pessoas p ON p.id = f.pessoa_id
     LEFT JOIN empresas e ON e.id = f.empresa_id
     WHERE f.id = $1`,
    [id]
  );
  return rows[0];
}

export async function create(data) {
  const { rows } = await pool.query(
    `INSERT INTO fichas_acompanhamento (pessoa_id, empresa_id, data_visita, contato_rh, parecer_geral)
     VALUES ($1, $2, $3, $4, $5)
     RETURNING *`,
    [
      data.pessoa_id || null,
      data.empresa_id || null,
      data.data_visita,
      data.contato_rh || null,
      data.parecer_geral || null,
    ]
  );
  return rows[0];
}

export async function update(id, data) {
  const { rows } = await pool.query(
    `UPDATE fichas_acompanhamento SET
      pessoa_id = COALESCE($2, pessoa_id),
      empresa_id = COALESCE($3, empresa_id),
      data_visita = COALESCE($4, data_visita),
      contato_rh = COALESCE($5, contato_rh),
      parecer_geral = COALESCE($6, parecer_geral)
     WHERE id = $1 RETURNING *`,
    [
      id,
      data.pessoa_id,
      data.empresa_id,
      data.data_visita,
      data.contato_rh,
      data.parecer_geral,
    ]
  );
  return rows[0];
}

export async function remove(id) {
  await pool.query('DELETE FROM fichas_acompanhamento WHERE id = $1', [id]);
}
