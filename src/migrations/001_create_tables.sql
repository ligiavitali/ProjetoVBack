-- Projeto de Extensão V - Migração 001
-- Criação das 6 tabelas obrigatórias

-- 1. USUARIOS (autenticação - independente)
CREATE TABLE IF NOT EXISTS usuarios (
  id SERIAL PRIMARY KEY,
  nome VARCHAR(255) NOT NULL,
  email VARCHAR(255) NOT NULL UNIQUE,
  senha_hash VARCHAR(255) NOT NULL,
  token_recuperacao VARCHAR(255),
  validade_token TIMESTAMP,
  nivel_acesso VARCHAR(20) NOT NULL DEFAULT 'usuario' CHECK (nivel_acesso IN ('admin', 'usuario')),
  ativo BOOLEAN DEFAULT true,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- 2. PESSOAS
CREATE TABLE IF NOT EXISTS pessoas (
  id SERIAL PRIMARY KEY,
  nome VARCHAR(255) NOT NULL,
  data_nascimento DATE,
  data_entrada DATE,
  telefone VARCHAR(50),
  nome_responsavel VARCHAR(255),
  telefone_responsavel VARCHAR(50),
  usa_medicamento BOOLEAN DEFAULT false,
  info_medicamentos TEXT,
  status VARCHAR(20) DEFAULT 'ativo' CHECK (status IN ('ativo', 'inativo')),
  email VARCHAR(255),
  cargo VARCHAR(255),
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- 3. EMPRESAS
CREATE TABLE IF NOT EXISTS empresas (
  id SERIAL PRIMARY KEY,
  nome_fantasia VARCHAR(255),
  razao_social VARCHAR(255) NOT NULL,
  cnpj VARCHAR(20) UNIQUE,
  endereco TEXT,
  telefone VARCHAR(50),
  contato_rh_nome VARCHAR(255),
  contato_rh_email VARCHAR(255),
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- 4. AVALIACOES (relacionamento 1:N com pessoas)
CREATE TABLE IF NOT EXISTS avaliacoes (
  id SERIAL PRIMARY KEY,
  pessoa_id INTEGER NOT NULL REFERENCES pessoas(id) ON DELETE CASCADE,
  data_avaliacao DATE NOT NULL,
  tipo VARCHAR(30) NOT NULL CHECK (tipo IN ('inicial', 'acompanhamento')),
  professor_responsavel VARCHAR(255),
  observacoes TEXT,
  situacoes_irritacao TEXT,
  -- q01 até q46 - VARCHAR(10) para Sim/Não/Raras vezes/Maioria das vezes
  q01 VARCHAR(20), q02 VARCHAR(20), q03 VARCHAR(20), q04 VARCHAR(20), q05 VARCHAR(20),
  q06 VARCHAR(20), q07 VARCHAR(20), q08 VARCHAR(20), q09 VARCHAR(20), q10 VARCHAR(20),
  q11 VARCHAR(20), q12 VARCHAR(20), q13 VARCHAR(20), q14 VARCHAR(20), q15 VARCHAR(20),
  q16 VARCHAR(20), q17 VARCHAR(20), q18 VARCHAR(20), q19 VARCHAR(20), q20 VARCHAR(20),
  q21 VARCHAR(20), q22 VARCHAR(20), q23 VARCHAR(20), q24 VARCHAR(20), q25 VARCHAR(20),
  q26 VARCHAR(20), q27 VARCHAR(20), q28 VARCHAR(20), q29 VARCHAR(20), q30 VARCHAR(20),
  q31 VARCHAR(20), q32 VARCHAR(20), q33 VARCHAR(20), q34 VARCHAR(20), q35 VARCHAR(20),
  q36 VARCHAR(20), q37 VARCHAR(20), q38 VARCHAR(20), q39 VARCHAR(20), q40 VARCHAR(20),
  q41 VARCHAR(20), q42 VARCHAR(20), q43 VARCHAR(20), q44 VARCHAR(20), q45 VARCHAR(20),
  q46 VARCHAR(20),
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX IF NOT EXISTS idx_avaliacoes_pessoa ON avaliacoes(pessoa_id);

-- 5. FICHAS_ACOMPANHAMENTO (pessoas 1:N, empresas 1:N)
CREATE TABLE IF NOT EXISTS fichas_acompanhamento (
  id SERIAL PRIMARY KEY,
  pessoa_id INTEGER REFERENCES pessoas(id) ON DELETE SET NULL,
  empresa_id INTEGER REFERENCES empresas(id) ON DELETE SET NULL,
  data_visita DATE NOT NULL,
  contato_rh VARCHAR(255),
  parecer_geral TEXT,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX IF NOT EXISTS idx_fichas_pessoa ON fichas_acompanhamento(pessoa_id);
CREATE INDEX IF NOT EXISTS idx_fichas_empresa ON fichas_acompanhamento(empresa_id);

-- 6. ENCAMINHAMENTOS (pessoas 1:N, empresas 1:N)
CREATE TABLE IF NOT EXISTS encaminhamentos (
  id SERIAL PRIMARY KEY,
  pessoa_id INTEGER NOT NULL REFERENCES pessoas(id) ON DELETE CASCADE,
  empresa_id INTEGER NOT NULL REFERENCES empresas(id) ON DELETE CASCADE,
  data_admissao DATE NOT NULL,
  funcao VARCHAR(255),
  contato_rh VARCHAR(255),
  data_provavel_desligamento DATE,
  status VARCHAR(20) DEFAULT 'ativo' CHECK (status IN ('ativo', 'desligado')),
  observacoes TEXT,
  ano_referencia INTEGER,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX IF NOT EXISTS idx_encaminhamentos_pessoa ON encaminhamentos(pessoa_id);
CREATE INDEX IF NOT EXISTS idx_encaminhamentos_empresa ON encaminhamentos(empresa_id);

-- 7. FORMULARIOS_AVALIACAO (modelos dinâmicos - ADMIN)
CREATE TABLE IF NOT EXISTS formularios_avaliacao (
  id SERIAL PRIMARY KEY,
  nome VARCHAR(255) NOT NULL,
  descricao TEXT,
  ativo BOOLEAN DEFAULT true,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- 8. FORMULARIOS_CAMPOS (campos avaliativos por formulário)
CREATE TABLE IF NOT EXISTS formularios_campos (
  id SERIAL PRIMARY KEY,
  formulario_id INTEGER NOT NULL REFERENCES formularios_avaliacao(id) ON DELETE CASCADE,
  ordem INTEGER DEFAULT 0,
  texto VARCHAR(500) NOT NULL,
  tipo_campo VARCHAR(20) DEFAULT 'radio' CHECK (tipo_campo IN ('texto', 'numero', 'select', 'checkbox', 'radio', 'textarea')),
  opcoes TEXT,
  obrigatorio BOOLEAN DEFAULT false,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX IF NOT EXISTS idx_formularios_campos_formulario ON formularios_campos(formulario_id);
