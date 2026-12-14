import HabilidadesRepository from '../repositories/habilidades.repository.js'
import { CATEGORIAS_HABILIDADES } from '../../database/habilidades-seed.js'

class HabilidadesService {

    async listar() {
        const rows = await HabilidadesRepository.findAll()
        const agrupado = {}

        for (const row of rows) {
            const categoria = row.categoria || 'Outras'
            if (!agrupado[categoria]) {
                agrupado[categoria] = []
            }
            agrupado[categoria].push({ id: row.id, nome: row.nome })
        }

        return agrupado
    }

    async criar({ nome, categoria } = {}) {
        const nomeLimpo = typeof nome === 'string'
            ? nome.trim().replace(/\s+/g, ' ')
            : ''

        if (nomeLimpo.length < 2 || nomeLimpo.length > 60) {
            throw {
                status: 400,
                mensagem: 'A habilidade deve ter entre 2 e 60 caracteres.',
            }
        }

        const existente = await HabilidadesRepository.findByNormalizedName(nomeLimpo)
        if (existente) {
            return { ...existente, criada: false }
        }

        const categoriaLimpa = typeof categoria === 'string' ? categoria.trim() : ''
        const categoriaFinal = CATEGORIAS_HABILIDADES.includes(categoriaLimpa)
            ? categoriaLimpa
            : 'Outras'

        try {
            const nova = await HabilidadesRepository.create({
                nome: nomeLimpo,
                categoria: categoriaFinal,
            })
            return { ...nova, criada: true }
        } catch (error) {
            if (error?.code === 'ER_DUP_ENTRY') {
                const duplicada = await HabilidadesRepository.findByNormalizedName(nomeLimpo)
                if (duplicada) {
                    return { ...duplicada, criada: false }
                }
            }
            throw error
        }
    }
}

export default new HabilidadesService()
