import pool from '../config/db.js';

export async function listar(req, res) {
  const { rows } = await pool.query('SELECT * FROM funcoes ORDER BY id');
  res.json(rows);
}

export async function criar(req, res) {
  const { titulo, descricao, departamento, nivel } = req.body;
  const { rows } = await pool.query(
    'INSERT INTO funcoes (titulo, descricao, departamento, nivel) VALUES ($1,$2,$3,$4) RETURNING *',
    [titulo || '', descricao || '', departamento || '', nivel || '']
  );
  res.status(201).json(rows[0]);
}

export async function atualizar(req, res) {
  const id = parseInt(req.params.id, 10);
  const { titulo, descricao, departamento, nivel } = req.body;
  await pool.query(
    'UPDATE funcoes SET titulo=$2,descricao=$3,departamento=$4,nivel=$5 WHERE id=$1',
    [id, titulo || '', descricao || '', departamento || '', nivel || '']
  );
  const { rows } = await pool.query('SELECT * FROM funcoes WHERE id=$1', [id]);
  res.json(rows[0]);
}

export async function excluir(req, res) {
  await pool.query('DELETE FROM funcoes WHERE id=$1', [parseInt(req.params.id, 10)]);
  res.status(204).send();
}
