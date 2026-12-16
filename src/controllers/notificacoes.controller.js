import NotificacoesService from '../services/notificacoes.service.js'

class NotificacoesController {

    async listar(req, res) {
        try {
            const resultado = await NotificacoesService.listar(req.usuario)
            return res.status(200).json(resultado)
        } catch (error) {
            const status = error.status || 500
            const mensagem = error.mensagem || 'Erro no servidor'
            return res.status(status).json({ erro: mensagem })
        }
    }

    async marcarComoLida(req, res) {
        try {
            const resultado = await NotificacoesService.marcarComoLida(req.usuario, req.params.id)
            return res.status(200).json(resultado)
        } catch (error) {
            const status = error.status || 500
            const mensagem = error.mensagem || 'Erro no servidor'
            return res.status(status).json({ erro: mensagem })
        }
    }

    async marcarTodasComoLidas(req, res) {
        try {
            const resultado = await NotificacoesService.marcarTodasComoLidas(req.usuario)
            return res.status(200).json(resultado)
        } catch (error) {
            const status = error.status || 500
            const mensagem = error.mensagem || 'Erro no servidor'
            return res.status(status).json({ erro: mensagem })
        }
    }
}

export default new NotificacoesController()
