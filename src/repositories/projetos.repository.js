import pool from '../../database/mysql.js'

class ProjetosRepository {

    async findByUsuario(usuarioId) {
        const [projetos] = await pool.execute(
            `SELECT id, usuario_id, titulo, descricao, tecnologias, link_repo, link_demo, criado_em
             FROM projetos
             WHERE usuario_id = ?
             ORDER BY criado_em DESC, id DESC`,
            [usuarioId],
        )

        if (!projetos.length) {
            return []
        }

        const ids = projetos.map((p) => p.id)
        const placeholders = ids.map(() => '?').join(', ')
        const [imagens] = await pool.execute(
            `SELECT id, projeto_id, imagem_url, ordem
             FROM projeto_imagens
             WHERE projeto_id IN (${placeholders})
             ORDER BY ordem ASC, id ASC`,
            ids,
        )

        const imagensPorProjeto = new Map()
        for (const img of imagens) {
            if (!imagensPorProjeto.has(img.projeto_id)) {
                imagensPorProjeto.set(img.projeto_id, [])
            }
            imagensPorProjeto.get(img.projeto_id).push({
                id: img.id,
                url: img.imagem_url,
                ordem: img.ordem,
            })
        }

        return projetos.map((projeto) => ({
            ...projeto,
            imagens: imagensPorProjeto.get(projeto.id) || [],
        }))
    }

    async findByIdAndUsuario(id, usuarioId, connection) {
        const conn = connection || pool
        const [rows] = await conn.execute(
            `SELECT id, usuario_id, titulo, descricao, tecnologias, link_repo, link_demo, criado_em
             FROM projetos
             WHERE id = ? AND usuario_id = ?
             LIMIT 1`,
            [id, usuarioId],
        )
        const projeto = rows[0]
        if (!projeto) return null

        const [imagens] = await conn.execute(
            `SELECT id, projeto_id, imagem_url, ordem
             FROM projeto_imagens
             WHERE projeto_id = ?
             ORDER BY ordem ASC, id ASC`,
            [projeto.id],
        )

        return {
            ...projeto,
            imagens: imagens.map((img) => ({
                id: img.id,
                url: img.imagem_url,
                ordem: img.ordem,
            })),
        }
    }

    async create(usuarioId, { titulo, descricao, tecnologias, link_repo, link_demo }, imagemUrls, connection) {
        const [result] = await connection.execute(
            `INSERT INTO projetos (usuario_id, titulo, descricao, tecnologias, link_repo, link_demo)
             VALUES (?, ?, ?, ?, ?, ?)`,
            [usuarioId, titulo, descricao, tecnologias, link_repo, link_demo],
        )
        const projetoId = result.insertId

        await this.insertImagens(projetoId, imagemUrls, connection)
        return projetoId
    }

    async update(id, usuarioId, { titulo, descricao, tecnologias, link_repo, link_demo }, imagemUrls, connection) {
        await connection.execute(
            `UPDATE projetos
             SET titulo = ?, descricao = ?, tecnologias = ?, link_repo = ?, link_demo = ?
             WHERE id = ? AND usuario_id = ?`,
            [titulo, descricao, tecnologias, link_repo, link_demo, id, usuarioId],
        )

        await connection.execute(
            `DELETE FROM projeto_imagens WHERE projeto_id = ?`,
            [id],
        )
        await this.insertImagens(id, imagemUrls, connection)
    }

    async insertImagens(projetoId, imagemUrls, connection) {
        if (!imagemUrls.length) return
        const placeholders = imagemUrls.map(() => '(?, ?, ?)').join(', ')
        const params = imagemUrls.flatMap((url, index) => [projetoId, url, index])
        await connection.execute(
            `INSERT INTO projeto_imagens (projeto_id, imagem_url, ordem) VALUES ${placeholders}`,
            params,
        )
    }

    async delete(id, usuarioId) {
        const [result] = await pool.execute(
            `DELETE FROM projetos WHERE id = ? AND usuario_id = ?`,
            [id, usuarioId],
        )
        return result.affectedRows > 0
    }
}

export default new ProjetosRepository()
