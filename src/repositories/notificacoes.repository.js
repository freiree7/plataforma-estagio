import pool from '../../database/mysql.js'

function formatRow(row) {
    if (!row) return null
    return {
        ...row,
        id: Number(row.id),
        usuario_id: Number(row.usuario_id),
        lida: Boolean(row.lida),
    }
}

class NotificacoesRepository {

    async create({ usuario_id, tipo, titulo, mensagem, link = null }) {
        const [result] = await pool.execute(
            `INSERT INTO notificacoes (usuario_id, tipo, titulo, mensagem, link)
             VALUES (?, ?, ?, ?, ?)`,
            [usuario_id, tipo, titulo, mensagem, link]
        )

        const [rows] = await pool.execute(
            `SELECT * FROM notificacoes WHERE id = ?`,
            [result.insertId]
        )

        return formatRow(rows[0])
    }

    async findByUsuario(usuarioId, limit = 50) {
        const safeLimit = Math.max(1, Math.min(Number(limit) || 50, 100))
        const [rows] = await pool.execute(
            `SELECT * FROM notificacoes
             WHERE usuario_id = ?
             ORDER BY criado_em DESC, id DESC
             LIMIT ${safeLimit}`,
            [usuarioId]
        )
        return rows.map(formatRow)
    }

    async countNaoLidas(usuarioId) {
        const [rows] = await pool.execute(
            `SELECT COUNT(*) AS total
             FROM notificacoes
             WHERE usuario_id = ? AND lida = 0`,
            [usuarioId]
        )
        return Number(rows[0]?.total || 0)
    }

    async marcarComoLida(id, usuarioId) {
        const [result] = await pool.execute(
            `UPDATE notificacoes
             SET lida = 1
             WHERE id = ? AND usuario_id = ?`,
            [id, usuarioId]
        )
        return result.affectedRows > 0
    }

    async marcarTodasComoLidas(usuarioId) {
        await pool.execute(
            `UPDATE notificacoes
             SET lida = 1
             WHERE usuario_id = ? AND lida = 0`,
            [usuarioId]
        )
    }
}

export default new NotificacoesRepository()
