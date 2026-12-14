import ProjetosService from '../services/projetos.service.js'

class ProjetosController {

    async listar(req, res) {
        try {
            const projetos = await ProjetosService.listar(req.usuario.id)
            return res.status(200).json(projetos)
        } catch (error) {
            const status = error.status || 500
            const mensagem = error.mensagem || 'Erro no servidor'
            return res.status(status).json({ erro: mensagem })
        }
    }

    async criar(req, res) {
        try {
            const projeto = await ProjetosService.criar(req.usuario.id, req.body)
            return res.status(201).json(projeto)
        } catch (error) {
            const status = error.status || 500
            const mensagem = error.mensagem || 'Erro no servidor'
            return res.status(status).json({ erro: mensagem })
        }
    }

    async atualizar(req, res) {
        try {
            const projeto = await ProjetosService.atualizar(req.usuario.id, req.params.id, req.body)
            return res.status(200).json(projeto)
        } catch (error) {
            const status = error.status || 500
            const mensagem = error.mensagem || 'Erro no servidor'
            return res.status(status).json({ erro: mensagem })
        }
    }

    async excluir(req, res) {
        try {
            await ProjetosService.excluir(req.usuario.id, req.params.id)
            return res.status(200).json({ mensagem: 'Projeto excluído com sucesso.' })
        } catch (error) {
            const status = error.status || 500
            const mensagem = error.mensagem || 'Erro no servidor'
            return res.status(status).json({ erro: mensagem })
        }
    }
}

export default new ProjetosController()
