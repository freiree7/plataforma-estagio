CREATE DATABASE IF NOT EXISTS vertex_dev;
USE vertex_dev;

-- ========================
-- LIMPEZA
-- ========================
SET FOREIGN_KEY_CHECKS = 0;

DROP TABLE IF EXISTS notificacoes;
DROP TABLE IF EXISTS vagas_salvas;
DROP TABLE IF EXISTS projeto_imagens;
DROP TABLE IF EXISTS projetos;
DROP TABLE IF EXISTS candidaturas;
DROP TABLE IF EXISTS vaga_habilidades;
DROP TABLE IF EXISTS usuario_habilidades;
DROP TABLE IF EXISTS vagas;
DROP TABLE IF EXISTS empresas;
DROP TABLE IF EXISTS perfis;
DROP TABLE IF EXISTS habilidades;
DROP TABLE IF EXISTS usuarios;

SET FOREIGN_KEY_CHECKS = 1;

-- ========================
-- USUÁRIOS (BASE)
-- ========================
CREATE TABLE usuarios (
  id INT AUTO_INCREMENT PRIMARY KEY,
  nome VARCHAR(100) NOT NULL,
  email VARCHAR(150) NOT NULL UNIQUE,
  senha VARCHAR(255) NOT NULL,
  tipo ENUM('aluno', 'empresa') NOT NULL,
  criado_em TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- ========================
-- EMPRESAS (CNPJ)
-- ========================
CREATE TABLE empresas (
  usuario_id INT PRIMARY KEY,
  cnpj VARCHAR(20) NOT NULL UNIQUE,

  CONSTRAINT fk_empresa_usuario
    FOREIGN KEY (usuario_id)
    REFERENCES usuarios(id)
    ON DELETE CASCADE
);

-- ========================
-- PERFIS (ALUNOS)
-- ========================
CREATE TABLE perfis (
  id INT AUTO_INCREMENT PRIMARY KEY,
  usuario_id INT UNIQUE,
  foto_url VARCHAR(500),
  bio TEXT,
  instituicao VARCHAR(150),
  curso VARCHAR(150),
  semestre VARCHAR(50),
  linkedin VARCHAR(255),
  github VARCHAR(255),
  telefone VARCHAR(20),

  CONSTRAINT fk_perfil_usuario
    FOREIGN KEY (usuario_id)
    REFERENCES usuarios(id)
    ON DELETE CASCADE
);

-- ========================
-- HABILIDADES
-- ========================
CREATE TABLE habilidades (
  id INT AUTO_INCREMENT PRIMARY KEY,
  nome VARCHAR(100) NOT NULL UNIQUE,
  categoria VARCHAR(80)
);

-- ========================
-- USUÁRIO x HABILIDADES (N:N)
-- ========================
CREATE TABLE usuario_habilidades (
  usuario_id INT,
  habilidade_id INT,

  PRIMARY KEY (usuario_id, habilidade_id),

  CONSTRAINT fk_usuario_habilidade_usuario
    FOREIGN KEY (usuario_id)
    REFERENCES usuarios(id)
    ON DELETE CASCADE,

  CONSTRAINT fk_usuario_habilidade_habilidade
    FOREIGN KEY (habilidade_id)
    REFERENCES habilidades(id)
    ON DELETE CASCADE
);

-- ========================
-- VAGAS (EMPRESAS)
-- ========================
CREATE TABLE vagas (
  id INT AUTO_INCREMENT PRIMARY KEY,
  titulo VARCHAR(150) NOT NULL,
  descricao TEXT NOT NULL,
  empresa_id INT NOT NULL,
  localizacao VARCHAR(150),
  tipo ENUM('remoto', 'presencial', 'hibrido'),
  criado_em TIMESTAMP DEFAULT CURRENT_TIMESTAMP,

  CONSTRAINT fk_vaga_empresa
    FOREIGN KEY (empresa_id)
    REFERENCES usuarios(id)
    ON DELETE CASCADE
);

-- ========================
-- VAGA x HABILIDADES (N:N)
-- ========================
CREATE TABLE vaga_habilidades (
  vaga_id INT,
  habilidade_id INT,

  PRIMARY KEY (vaga_id, habilidade_id),

  CONSTRAINT fk_vaga_habilidade_vaga
    FOREIGN KEY (vaga_id)
    REFERENCES vagas(id)
    ON DELETE CASCADE,

  CONSTRAINT fk_vaga_habilidade_habilidade
    FOREIGN KEY (habilidade_id)
    REFERENCES habilidades(id)
    ON DELETE CASCADE
);

-- ========================
-- CANDIDATURAS (ALUNOS)
-- ========================
CREATE TABLE candidaturas (
  id INT AUTO_INCREMENT PRIMARY KEY,
  usuario_id INT NOT NULL,
  vaga_id INT NOT NULL,
  status ENUM('pendente', 'aprovado', 'rejeitado') DEFAULT 'pendente',
  criado_em TIMESTAMP DEFAULT CURRENT_TIMESTAMP,

  UNIQUE (usuario_id, vaga_id),

  CONSTRAINT fk_candidatura_usuario
    FOREIGN KEY (usuario_id)
    REFERENCES usuarios(id)
    ON DELETE CASCADE,

  CONSTRAINT fk_candidatura_vaga
    FOREIGN KEY (vaga_id)
    REFERENCES vagas(id)
    ON DELETE CASCADE
);

-- ========================
-- PORTFÓLIO DE PROJETOS (ALUNOS)
-- ========================
CREATE TABLE projetos (
  id INT AUTO_INCREMENT PRIMARY KEY,
  usuario_id INT NOT NULL,
  titulo VARCHAR(120) NOT NULL,
  descricao TEXT,
  tecnologias VARCHAR(300),
  link_repo VARCHAR(255),
  link_demo VARCHAR(255),
  criado_em TIMESTAMP DEFAULT CURRENT_TIMESTAMP,

  CONSTRAINT fk_projeto_usuario
    FOREIGN KEY (usuario_id)
    REFERENCES usuarios(id)
    ON DELETE CASCADE
);

CREATE TABLE projeto_imagens (
  id INT AUTO_INCREMENT PRIMARY KEY,
  projeto_id INT NOT NULL,
  imagem_url VARCHAR(500) NOT NULL,
  ordem INT NOT NULL DEFAULT 0,

  CONSTRAINT fk_projeto_imagem_projeto
    FOREIGN KEY (projeto_id)
    REFERENCES projetos(id)
    ON DELETE CASCADE
);

-- ========================
-- VAGAS SALVAS (ALUNOS)
-- ========================
CREATE TABLE vagas_salvas (
  usuario_id INT NOT NULL,
  vaga_id INT NOT NULL,
  criado_em TIMESTAMP DEFAULT CURRENT_TIMESTAMP,

  PRIMARY KEY (usuario_id, vaga_id),

  CONSTRAINT fk_vaga_salva_usuario
    FOREIGN KEY (usuario_id)
    REFERENCES usuarios(id)
    ON DELETE CASCADE,

  CONSTRAINT fk_vaga_salva_vaga
    FOREIGN KEY (vaga_id)
    REFERENCES vagas(id)
    ON DELETE CASCADE
);

-- ========================
-- NOTIFICAÇÕES
-- ========================
CREATE TABLE notificacoes (
  id BIGINT AUTO_INCREMENT PRIMARY KEY,
  usuario_id INT NOT NULL,
  tipo VARCHAR(60) NOT NULL,
  titulo VARCHAR(140) NOT NULL,
  mensagem VARCHAR(500) NOT NULL,
  link VARCHAR(255) NULL,
  lida TINYINT(1) NOT NULL DEFAULT 0,
  criado_em TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,

  INDEX idx_notificacoes_usuario_data (usuario_id, criado_em DESC),
  INDEX idx_notificacoes_usuario_lida (usuario_id, lida),

  CONSTRAINT fk_notificacao_usuario
    FOREIGN KEY (usuario_id)
    REFERENCES usuarios(id)
    ON DELETE CASCADE
);

INSERT INTO habilidades (nome, categoria) VALUES
('JavaScript', 'Linguagens'),
('TypeScript', 'Linguagens'),
('Python', 'Linguagens'),
('Java', 'Linguagens'),
('C#', 'Linguagens'),
('C++', 'Linguagens'),
('C', 'Linguagens'),
('PHP', 'Linguagens'),
('Go', 'Linguagens'),
('Rust', 'Linguagens'),
('Kotlin', 'Linguagens'),
('Swift', 'Linguagens'),
('Ruby', 'Linguagens'),
('SQL', 'Linguagens'),
('HTML', 'Linguagens'),
('CSS', 'Linguagens'),
('Dart', 'Linguagens'),
('R', 'Linguagens'),
('React', 'Frameworks e Bibliotecas'),
('Next.js', 'Frameworks e Bibliotecas'),
('Node.js', 'Frameworks e Bibliotecas'),
('Express', 'Frameworks e Bibliotecas'),
('Vue.js', 'Frameworks e Bibliotecas'),
('Angular', 'Frameworks e Bibliotecas'),
('Tailwind CSS', 'Frameworks e Bibliotecas'),
('React Native', 'Frameworks e Bibliotecas'),
('Flutter', 'Frameworks e Bibliotecas'),
('Spring Boot', 'Frameworks e Bibliotecas'),
('Django', 'Frameworks e Bibliotecas'),
('FastAPI', 'Frameworks e Bibliotecas'),
('Laravel', 'Frameworks e Bibliotecas'),
('.NET', 'Frameworks e Bibliotecas'),
('NestJS', 'Frameworks e Bibliotecas'),
('Bootstrap', 'Frameworks e Bibliotecas'),
('GraphQL', 'Frameworks e Bibliotecas'),
('MySQL', 'Bancos de Dados'),
('PostgreSQL', 'Bancos de Dados'),
('MongoDB', 'Bancos de Dados'),
('SQLite', 'Bancos de Dados'),
('Redis', 'Bancos de Dados'),
('Firebase', 'Bancos de Dados'),
('Supabase', 'Bancos de Dados'),
('Oracle', 'Bancos de Dados'),
('SQL Server', 'Bancos de Dados'),
('Git', 'Ferramentas e Cloud'),
('GitHub', 'Ferramentas e Cloud'),
('Docker', 'Ferramentas e Cloud'),
('Linux', 'Ferramentas e Cloud'),
('AWS', 'Ferramentas e Cloud'),
('Azure', 'Ferramentas e Cloud'),
('Google Cloud', 'Ferramentas e Cloud'),
('CI/CD', 'Ferramentas e Cloud'),
('Kubernetes', 'Ferramentas e Cloud'),
('Postman', 'Ferramentas e Cloud'),
('Jira', 'Ferramentas e Cloud'),
('Jest', 'Ferramentas e Cloud'),
('Cypress', 'Ferramentas e Cloud'),
('Figma', 'Dados e Design'),
('UI/UX Design', 'Dados e Design'),
('Power BI', 'Dados e Design'),
('Excel', 'Dados e Design'),
('Tableau', 'Dados e Design'),
('Pandas', 'Dados e Design'),
('Machine Learning', 'Dados e Design'),
('Análise de Dados', 'Dados e Design'),
('Comunicação', 'Soft Skills'),
('Trabalho em equipe', 'Soft Skills'),
('Proatividade', 'Soft Skills'),
('Resolução de problemas', 'Soft Skills'),
('Organização', 'Soft Skills'),
('Pensamento crítico', 'Soft Skills'),
('Adaptabilidade', 'Soft Skills'),
('Liderança', 'Soft Skills'),
('Gestão de tempo', 'Soft Skills'),
('Inglês', 'Soft Skills');