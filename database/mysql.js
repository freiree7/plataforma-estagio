import mysql from 'mysql2/promise'
import dotenv from 'dotenv'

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

async function testarConexao() {
  let connection
  try {
    connection = await pool.getConnection()
    await garantirColunasPerfil(connection)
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
