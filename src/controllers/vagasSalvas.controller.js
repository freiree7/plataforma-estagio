import VagasSalvasService from '../services/vagasSalvas.service.js'

class VagasSalvasController {

    async listar(req, res) {
        try {
            const vagas = await VagasSalvasService.listar(req.usuario)
            return res.status(200).json(vagas)
        } catch (error) {
            const status = error.status || 500
            const mensagem = error.mensagem || 'Erro no servidor'
            return res.status(status).json({ erro: mensagem })
        }
    }

    async salvar(req, res) {
        try {
            const vagaId = req.params.vagaId ?? req.body?.vagaId
            const resultado = await VagasSalvasService.salvar(req.usuario, vagaId)
            return res.status(201).json(resultado)
        } catch (error) {
            const status = error.status || 500
            const mensagem = error.mensagem || 'Erro no servidor'
            return res.status(status).json({ erro: mensagem })
        }
    }

    async remover(req, res) {
        try {
            const resultado = await VagasSalvasService.remover(req.usuario, req.params.vagaId)
            return res.status(200).json(resultado)
        } catch (error) {
            const status = error.status || 500
            const mensagem = error.mensagem || 'Erro no servidor'
            return res.status(status).json({ erro: mensagem })
        }
    }
}

export default new VagasSalvasController()
