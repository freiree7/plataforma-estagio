import pool from '../../database/mysql.js'
import PerfilRepository from '../repositories/perfil.repository.js'
import HabilidadesRepository from '../repositories/habilidades.repository.js'
import UsuariosRepository from '../repositories/usuarios.repository.js'

function sanitizeOptionalText(value) {
    return typeof value === 'string' && value.trim() ? value.trim() : null
}

class PerfilService {

    async getPerfil(usuarioId) {
        const perfil = await PerfilRepository.findPerfilCompleto(usuarioId)
        if (!perfil) {
            throw { status: 404, mensagem: 'Perfil não encontrado' }
        }
        return perfil
    }

    async updatePerfil(usuarioId, dados) {
        const perfilAtual = await PerfilRepository.findPerfilCompleto(usuarioId)
        if (!perfilAtual) {
            throw { status: 404, mensagem: 'Perfil não encontrado' }
        }

        const nome        = (typeof dados.nome === 'string' ? dados.nome.trim() : '') || perfilAtual.nome
        const email       = (typeof dados.email === 'string' ? dados.email.trim().toLowerCase() : '') || perfilAtual.email
        const bio         = sanitizeOptionalText(dados.bio)
        const instituicao = sanitizeOptionalText(dados.instituicao)
        const curso       = sanitizeOptionalText(dados.curso)
        const semestre    = sanitizeOptionalText(dados.semestre)
        const linkedin    = sanitizeOptionalText(dados.linkedin)
        const github      = sanitizeOptionalText(dados.github)
        const telefone    = sanitizeOptionalText(dados.telefone)

        if (email !== perfilAtual.email) {
            const emailExistente = await UsuariosRepository.findByEmail(email)
            if (emailExistente && emailExistente.id !== usuarioId) {
                throw { status: 400, mensagem: 'Email já cadastrado' }
            }
        }

        const connection = await pool.getConnection()
        try {
            await connection.beginTransaction()
            await PerfilRepository.updatePerfil(
                usuarioId,
                { nome, email, bio, instituicao, curso, semestre, linkedin, github, telefone },
                connection
            )
            await connection.commit()
        } catch (error) {
            await connection.rollback()
            throw error
        } finally {
            connection.release()
        }
    }

    async getHabilidades(usuarioId) {
        return PerfilRepository.findHabilidadesByUsuario(usuarioId)
    }

    async updateHabilidades(usuarioId, habilidadeIds) {
        if (!Array.isArray(habilidadeIds)) {
            throw { status: 400, mensagem: 'habilidadeIds deve ser um array' }
        }

        const idsUnicos = [...new Set(
            habilidadeIds
                .map((id) => Number(id))
                .filter((id) => Number.isInteger(id) && id > 0)
        )]

        if (idsUnicos.length > 0) {
            const todas = await HabilidadesRepository.findAll()
            const idsValidos = new Set(todas.map((h) => h.id))
            const invalido = idsUnicos.find((id) => !idsValidos.has(id))

            if (invalido !== undefined) {
                throw { status: 400, mensagem: 'Uma ou mais habilidades são inválidas' }
            }
        }

        const connection = await pool.getConnection()

        try {
            await connection.beginTransaction()
            await PerfilRepository.deleteHabilidadesByUsuario(usuarioId, connection)
            await PerfilRepository.insertHabilidades(usuarioId, idsUnicos, connection)
            await connection.commit()
        } catch (error) {
            await connection.rollback()
            throw error
        } finally {
            connection.release()
        }

        return PerfilRepository.findHabilidadesByUsuario(usuarioId)
    }
}

export default new PerfilService()
