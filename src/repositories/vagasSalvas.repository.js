import pool from '../../database/mysql.js'

function parseIdList(valor) {
    if (valor == null || valor === '') return []
    if (Array.isArray(valor)) return valor.map(Number)
    return String(valor)
        .split(',')
        .map((id) => Number(id.trim()))
        .filter((id) => Number.isInteger(id) && id > 0)
}

class VagasSalvasRepository {

    async findByUsuario(usuarioId) {
        const sql = `
            SELECT
                v.*,
                vs.criado_em AS salvo_em,
                e.nome_fantasia,
                u.nome AS nome_empresa,
                (
                    SELECT GROUP_CONCAT(vh.habilidade_id)
                    FROM vaga_habilidades vh
                    WHERE vh.vaga_id = v.id AND vh.nivel = 'obrigatorio'
                ) AS habilidades_obrigatorias_ids
            FROM vagas_salvas vs
            JOIN vagas v ON v.id = vs.vaga_id
            JOIN usuarios u ON u.id = v.empresa_id
            LEFT JOIN empresas e ON e.usuario_id = v.empresa_id
            WHERE vs.usuario_id = ?
            ORDER BY vs.criado_em DESC
        `
        const [rows] = await pool.execute(sql, [usuarioId])
        return rows.map((row) => ({
            ...row,
            habilidades_obrigatorias_ids: parseIdList(row.habilidades_obrigatorias_ids),
        }))
    }

    async save(usuarioId, vagaId) {
        await pool.execute(
            `INSERT IGNORE INTO vagas_salvas (usuario_id, vaga_id) VALUES (?, ?)`,
            [usuarioId, vagaId]
        )
    }

    async remove(usuarioId, vagaId) {
        const [result] = await pool.execute(
            `DELETE FROM vagas_salvas WHERE usuario_id = ? AND vaga_id = ?`,
            [usuarioId, vagaId]
        )
        return result.affectedRows > 0
    }
}

export default new VagasSalvasRepository()
