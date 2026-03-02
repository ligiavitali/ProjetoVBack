import pool from '../config/db.js';

export async function listar(req, res) {
  const { rows } = await pool.query('SELECT * FROM avaliacao_config ORDER BY id');
  res.json(rows);
}

export async function criar(req, res) {
  const { tipo, criterios, periodo, responsavel } = req.body;
  const { rows } = await pool.query(
    'INSERT INTO avaliacao_config (tipo, criterios, periodo, responsavel) VALUES ($1,$2,$3,$4) RETURNING *',
    [tipo || '', criterios || '', periodo || '', responsavel || '']
  );
  res.status(201).json(rows[0]);
}

export async function atualizar(req, res) {
  const id = parseInt(req.params.id, 10);
  const { tipo, criterios, periodo, responsavel } = req.body;
  await pool.query(
    'UPDATE avaliacao_config SET tipo=$2,criterios=$3,periodo=$4,responsavel=$5 WHERE id=$1',
    [id, tipo || '', criterios || '', periodo || '', responsavel || '']
  );
  const { rows } = await pool.query('SELECT * FROM avaliacao_config WHERE id=$1', [id]);
  res.json(rows[0]);
}

export async function excluir(req, res) {
  await pool.query('DELETE FROM avaliacao_config WHERE id=$1', [parseInt(req.params.id, 10)]);
  res.status(204).send();
}
