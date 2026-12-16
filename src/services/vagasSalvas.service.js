import VagasSalvasRepository from '../repositories/vagasSalvas.repository.js'
import VagasRepository from '../repositories/vagas.repository.js'
import PerfilRepository from '../repositories/perfil.repository.js'

class VagasSalvasService {

    _assertAluno(usuario) {
        if (!usuario || usuario.tipo !== 'aluno') {
            throw { status: 403, mensagem: 'Apenas alunos podem realizar esta ação' }
        }
    }

    _parseVagaId(vagaIdParam) {
        const vagaId = Number(vagaIdParam)
        if (!Number.isInteger(vagaId) || vagaId <= 0) {
            throw { status: 400, mensagem: 'ID da vaga inválido' }
        }
        return vagaId
    }

    async listar(usuario) {
        this._assertAluno(usuario)

        const [vagas, habilidadesAluno] = await Promise.all([
            VagasSalvasRepository.findByUsuario(usuario.id),
            PerfilRepository.findHabilidadeIdsByUsuario(usuario.id),
        ])

        const setAluno = new Set(habilidadesAluno.map(Number))

        return vagas.map((vaga) => {
            const obrigatorias = vaga.habilidades_obrigatorias_ids || []
            const compativeis = obrigatorias.filter((id) => setAluno.has(Number(id))).length
            return {
                ...vaga,
                match: { total: obrigatorias.length, compativeis },
            }
        })
    }

    async salvar(usuario, vagaIdParam) {
        this._assertAluno(usuario)
        const vagaId = this._parseVagaId(vagaIdParam)

        const vaga = await VagasRepository.findResumoById(vagaId)
        if (!vaga) {
            throw { status: 404, mensagem: 'Vaga não encontrada' }
        }

        await VagasSalvasRepository.save(usuario.id, vagaId)
        return { vagaId, salvo: true, mensagem: 'Vaga salva com sucesso' }
    }

    async remover(usuario, vagaIdParam) {
        this._assertAluno(usuario)
        const vagaId = this._parseVagaId(vagaIdParam)

        await VagasSalvasRepository.remove(usuario.id, vagaId)
        return { vagaId, salvo: false, mensagem: 'Vaga removida dos salvos' }
    }
}

export default new VagasSalvasService()
