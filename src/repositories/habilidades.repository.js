import pool from '../../database/mysql.js'

class HabilidadesRepository {

    async findAll() {
        const sql = `
            SELECT id, nome, categoria
            FROM habilidades
            ORDER BY categoria, nome
        `
        const [rows] = await pool.execute(sql)
        return rows
    }

    async findByNormalizedName(nome) {
        const [rows] = await pool.execute(
            `SELECT id, nome, categoria
             FROM habilidades
             WHERE LOWER(TRIM(nome)) = LOWER(TRIM(?))
             LIMIT 1`,
            [nome],
        )
        return rows[0] || null
    }

    async create({ nome, categoria }) {
        const [result] = await pool.execute(
            `INSERT INTO habilidades (nome, categoria) VALUES (?, ?)`,
            [nome, categoria],
        )
        return {
            id: result.insertId,
            nome,
            categoria,
        }
    }
}

export default new HabilidadesRepository()
