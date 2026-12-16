import mysql from 'mysql2/promise'
import dotenv from 'dotenv'
import { HABILIDADES_SEED } from './habilidades-seed.js'

dotenv.config()

const pool = mysql.createPool({
  host: process.env.DB_HOST,
  user: process.env.DB_USER,
  password: process.env.DB_PASSWORD,
  database: process.env.DB_NAME,
  port: process.env.DB_PORT,
  connectionLimit: 10,
  queueLimit: 0,
  waitForConnections: true,
})

const PERFIS_ACADEMIC_COLUMNS = [
  { name: 'instituicao', definition: 'VARCHAR(150) NULL AFTER bio' },
  { name: 'curso', definition: 'VARCHAR(150) NULL AFTER instituicao' },
  { name: 'semestre', definition: 'VARCHAR(50) NULL AFTER curso' },
]

async function garantirColunasPerfil(connection) {
  const [rows] = await connection.execute(
    `SELECT COLUMN_NAME
     FROM information_schema.COLUMNS
     WHERE TABLE_SCHEMA = DATABASE() AND TABLE_NAME = 'perfis'`,
  )
  const existing = new Set(rows.map((row) => row.COLUMN_NAME))

  for (const col of PERFIS_ACADEMIC_COLUMNS) {
    if (!existing.has(col.name)) {
      await connection.execute(`ALTER TABLE perfis ADD COLUMN ${col.name} ${col.definition}`)
    }
  }
}

async function normalizarCategoriasAntigas(connection) {
  await connection.execute(
    `UPDATE habilidades SET categoria = 'Frameworks e Bibliotecas' WHERE categoria = 'Frameworks'`,
  )
  await connection.execute(
    `UPDATE habilidades SET categoria = 'Dados e Design' WHERE nome = 'Figma' AND categoria = 'Ferramentas'`,
  )
  await connection.execute(
    `UPDATE habilidades SET categoria = 'Ferramentas e Cloud' WHERE categoria = 'Ferramentas'`,
  )
}

async function garantirHabilidadesBase(connection) {
  if (!HABILIDADES_SEED.length) return
  const placeholders = HABILIDADES_SEED.map(() => '(?, ?)').join(', ')
  const values = HABILIDADES_SEED.flatMap((item) => [item.nome, item.categoria])
  await connection.execute(
    `INSERT IGNORE INTO habilidades (nome, categoria) VALUES ${placeholders}`,
    values,
  )
}

async function garantirTabelasProjetos(connection) {
  await connection.execute(`
    CREATE TABLE IF NOT EXISTS projetos (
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
    )
  `)

  await connection.execute(`
    CREATE TABLE IF NOT EXISTS projeto_imagens (
      id INT AUTO_INCREMENT PRIMARY KEY,
      projeto_id INT NOT NULL,
      imagem_url VARCHAR(500) NOT NULL,
      ordem INT NOT NULL DEFAULT 0,
      CONSTRAINT fk_projeto_imagem_projeto
        FOREIGN KEY (projeto_id)
        REFERENCES projetos(id)
        ON DELETE CASCADE
    )
  `)
}

async function garantirTabelaVagasSalvas(connection) {
  await connection.execute(`
    CREATE TABLE IF NOT EXISTS vagas_salvas (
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
    )
  `)
}

async function garantirTabelaNotificacoes(connection) {
  await connection.execute(`
    CREATE TABLE IF NOT EXISTS notificacoes (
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
    )
  `)
}

async function testarConexao() {
  let connection
  try {
    connection = await pool.getConnection()
    await garantirColunasPerfil(connection)
    await normalizarCategoriasAntigas(connection)
    await garantirHabilidadesBase(connection)
    await garantirTabelasProjetos(connection)
    await garantirTabelaVagasSalvas(connection)
    await garantirTabelaNotificacoes(connection)
    console.log('MySQL conectado com sucesso')
  } catch (error) {
    console.error('Erro ao conectar no MySQL:', error.message)
    process.exit(1)
  } finally {
    connection?.release()
  }
}

testarConexao()

export default pool
