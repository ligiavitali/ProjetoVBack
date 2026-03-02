CREATE TABLE IF NOT EXISTS controle_interno (
  id SERIAL PRIMARY KEY,
  nome_usuario VARCHAR(255),
  data_json JSONB,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS funcoes (
  id SERIAL PRIMARY KEY,
  titulo VARCHAR(255),
  descricao TEXT,
  departamento VARCHAR(255),
  nivel VARCHAR(255),
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS avaliacao_config (
  id SERIAL PRIMARY KEY,
  tipo VARCHAR(255),
  criterios TEXT,
  periodo VARCHAR(255),
  responsavel VARCHAR(255),
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);
