import NotificacoesRepository from '../repositories/notificacoes.repository.js'
import eventBus from '../realtime/eventBus.js'

class NotificacoesService {

    async listar(usuario) {
        const [notificacoes, nao_lidas] = await Promise.all([
            NotificacoesRepository.findByUsuario(usuario.id, 50),
            NotificacoesRepository.countNaoLidas(usuario.id),
        ])

        return { notificacoes, nao_lidas }
    }

    async marcarComoLida(usuario, idParam) {
        const id = Number(idParam)
        if (!Number.isInteger(id) || id <= 0) {
            throw { status: 400, mensagem: 'ID da notificação inválido' }
        }

        const atualizada = await NotificacoesRepository.marcarComoLida(id, usuario.id)
        if (!atualizada) {
            throw { status: 404, mensagem: 'Notificação não encontrada' }
        }

        const nao_lidas = await NotificacoesRepository.countNaoLidas(usuario.id)
        return { id, lida: true, nao_lidas }
    }

    async marcarTodasComoLidas(usuario) {
        await NotificacoesRepository.marcarTodasComoLidas(usuario.id)
        return { mensagem: 'Notificações marcadas como lidas', nao_lidas: 0 }
    }

    async criarEDisparar({ usuarioId, tipo, titulo, mensagem, link = null }) {
        const notificacao = await NotificacoesRepository.create({
            usuario_id: usuarioId,
            tipo,
            titulo: String(titulo || '').slice(0, 140),
            mensagem: String(mensagem || '').slice(0, 500),
            link: link ? String(link).slice(0, 255) : null,
        })

        if (notificacao) {
            eventBus.publish(usuarioId, 'notificacao:nova', { notificacao })
        }

        return notificacao
    }

    async notificarSeguro(payload) {
        try {
            return await this.criarEDisparar(payload)
        } catch (error) {
            console.error('Erro ao registrar notificação:', error.message)
            return null
        }
    }
}

export default new NotificacoesService()
