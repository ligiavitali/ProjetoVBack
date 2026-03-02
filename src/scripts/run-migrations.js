import pg from 'pg';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import 'dotenv/config';

const __dirname = path.dirname(fileURLToPath(import.meta.url));

const pool = new pg.Pool({
  connectionString: process.env.DATABASE_URL,
});

async function runMigrations() {
  const client = await pool.connect();
  try {
    const migrationsPath = path.join(__dirname, '..', 'migrations');
    const files = fs.readdirSync(migrationsPath).filter(f => f.endsWith('.sql')).sort();
    
    for (const file of files) {
      console.log(`Executando migração: ${file}`);
      const sql = fs.readFileSync(path.join(migrationsPath, file), 'utf8');
      await client.query(sql);
      console.log(`  ✓ ${file} executada com sucesso`);
    }
    console.log('Todas as migrations executadas com sucesso.');
  } catch (err) {
    console.error('Erro ao executar migrations:', err);
    process.exit(1);
  } finally {
    client.release();
    await pool.end();
  }
}

runMigrations();
