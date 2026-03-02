import pool from '../config/db.js';

export async function listar(req, res) {
  try {
    const { rows } = await pool.query(
      'SELECT * FROM controle_interno ORDER BY id DESC'
    );
    const items = rows.map(r => ({
      id: r.id,
      nomeUsuario: r.nome_usuario,
      data: r.data_json?.data || r.data_json || [],
    }));
    res.json(items);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
}

export async function criar(req, res) {
  try {
    const { data, nomeUsuario } = req.body;
    const { rows } = await pool.query(
      'INSERT INTO controle_interno (nome_usuario, data_json) VALUES ($1, $2) RETURNING *',
      [nomeUsuario || '', JSON.stringify({ data: data || [] })]
    );
    res.status(201).json({
      id: rows[0].id,
      nomeUsuario: rows[0].nome_usuario,
      data: data || [],
    });
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
}

export async function atualizar(req, res) {
  try {
    const id = parseInt(req.params.id, 10);
    const { data, nomeUsuario } = req.body;
    await pool.query(
      'UPDATE controle_interno SET nome_usuario = $2, data_json = $3 WHERE id = $1',
      [id, nomeUsuario || '', JSON.stringify({ data: data || [] })]
    );
    const { rows } = await pool.query('SELECT * FROM controle_interno WHERE id = $1', [id]);
    res.json({
      id: rows[0].id,
      nomeUsuario: rows[0].nome_usuario,
      data: rows[0].data_json?.data || [],
    });
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
}

export async function excluir(req, res) {
  try {
    await pool.query('DELETE FROM controle_interno WHERE id = $1', [parseInt(req.params.id, 10)]);
    res.status(204).send();
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
}
