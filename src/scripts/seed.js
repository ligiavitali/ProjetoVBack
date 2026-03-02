import pool from '../config/db.js';
import bcrypt from 'bcrypt';

async function seed() {
  const client = await pool.connect();
  try {
    const hash = await bcrypt.hash('admin123', 10);
    await client.query(`
      INSERT INTO usuarios (nome, email, senha_hash, nivel_acesso)
      VALUES ('Administrador', 'admin@sistema.com', $1, 'admin')
      ON CONFLICT (email) DO NOTHING
    `, [hash]);
    console.log('Seed: usuário admin@sistema.com criado (senha: admin123)');
  } catch (err) {
    console.error('Erro no seed:', err);
    process.exit(1);
  } finally {
    client.release();
    await pool.end();
  }
}

seed();
