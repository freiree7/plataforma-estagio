import fs from 'fs/promises'
import path from 'path'
import crypto from 'crypto'
import { fileURLToPath } from 'url'
import pool from '../../database/mysql.js'
import ProjetosRepository from '../repositories/projetos.repository.js'

const __filename = fileURLToPath(import.meta.url)
const __dirname = path.dirname(__filename)

const UPLOADS_PREFIX = '/uploads/projetos/'
const UPLOADS_DIR = path.resolve(__dirname, '../../uploads/projetos')
const MAX_IMAGES = 6
const MAX_IMAGE_BYTES = 2 * 1024 * 1024
const EXT_MAP = { jpeg: 'jpg', png: 'png', webp: 'webp' }

function sanitizeOptionalText(value, maxLength) {
    if (typeof value !== 'string') return null
    const trimmed = value.trim()
    if (!trimmed) return null
    return maxLength ? trimmed.slice(0, maxLength) : trimmed
}

function normalizeTecnologias(value) {
    const list = Array.isArray(value)
        ? value
        : typeof value === 'string'
            ? value.split(',')
            : []

    const cleaned = list
        .map((item) => String(item).trim())
        .filter(Boolean)

    if (!cleaned.length) return null
    return cleaned.join(', ').slice(0, 300)
}

function normalizeOptionalUrl(value, fieldLabel) {
    if (typeof value !== 'string' || !value.trim()) return null
    const trimmed = value.trim()
    const candidate = /^https?:\/\//i.test(trimmed) ? trimmed : `https://${trimmed}`
    try {
        const parsed = new URL(candidate)
        if ((parsed.protocol !== 'http:' && parsed.protocol !== 'https:') || !parsed.hostname.includes('.')) {
            throw new Error('URL inválida')
        }
        return parsed.href.slice(0, 255)
    } catch {
        throw { status: 400, mensagem: `Link de ${fieldLabel} inválido.` }
    }
}

async function saveDataUrl(dataUrl) {
    const match = String(dataUrl).match(/^data:image\/(jpeg|png|webp);base64,([A-Za-z0-9+/=]+)$/)
    if (!match) {
        throw { status: 400, mensagem: 'Formato de imagem inválido. Use JPG, PNG ou WebP.' }
    }

    const ext = EXT_MAP[match[1]]
    const buffer = Buffer.from(match[2], 'base64')
    if (buffer.byteLength === 0 || buffer.byteLength > MAX_IMAGE_BYTES) {
        throw { status: 400, mensagem: 'Cada imagem deve ter no máximo 2 MB após normalização.' }
    }

    await fs.mkdir(UPLOADS_DIR, { recursive: true })
    const filename = `${crypto.randomUUID()}.${ext}`
    await fs.writeFile(path.join(UPLOADS_DIR, filename), buffer)
    return `${UPLOADS_PREFIX}${filename}`
}

async function removeUnusedFiles(urls) {
    for (const url of urls) {
        if (typeof url !== 'string' || !url.startsWith(UPLOADS_PREFIX)) continue
        const filename = path.basename(url)
        try {
            await fs.unlink(path.join(UPLOADS_DIR, filename))
        } catch {
            // Arquivo já removido ou inacessível não deve bloquear a resposta.
        }
    }
}

async function resolveProjectImages(rawImages, allowedExistingUrls = new Set()) {
    if (!Array.isArray(rawImages)) return { finalUrls: [], newlyCreated: [] }
    if (rawImages.length > MAX_IMAGES) {
        throw { status: 400, mensagem: `Você pode enviar no máximo ${MAX_IMAGES} telas por projeto.` }
    }

    const finalUrls = []
    const newlyCreated = []

    try {
        for (const item of rawImages) {
            if (typeof item !== 'string') continue
            const trimmed = item.trim()
            if (!trimmed) continue

            if (allowedExistingUrls.has(trimmed)) {
                finalUrls.push(trimmed)
                continue
            }

            if (trimmed.startsWith('data:image/')) {
                const url = await saveDataUrl(trimmed)
                finalUrls.push(url)
                newlyCreated.push(url)
                continue
            }

            throw { status: 400, mensagem: 'Referência de imagem inválida.' }
        }
        return { finalUrls, newlyCreated }
    } catch (error) {
        await removeUnusedFiles(newlyCreated)
        throw error
    }
}

class ProjetosService {

    async listar(usuarioId) {
        return ProjetosRepository.findByUsuario(usuarioId)
    }

    async criar(usuarioId, dados = {}) {
        const titulo = typeof dados.titulo === 'string' ? dados.titulo.trim() : ''
        if (titulo.length < 2 || titulo.length > 120) {
            throw { status: 400, mensagem: 'O título do projeto deve ter entre 2 e 120 caracteres.' }
        }

        const payload = {
            titulo,
            descricao: sanitizeOptionalText(dados.descricao, 1200),
            tecnologias: normalizeTecnologias(dados.tecnologias),
            link_repo: normalizeOptionalUrl(dados.link_repo, 'repositório'),
            link_demo: normalizeOptionalUrl(dados.link_demo, 'demonstração'),
        }

        const { finalUrls, newlyCreated } = await resolveProjectImages(dados.imagens)

        const connection = await pool.getConnection()
        try {
            await connection.beginTransaction()
            const projetoId = await ProjetosRepository.create(usuarioId, payload, finalUrls, connection)
            const criado = await ProjetosRepository.findByIdAndUsuario(projetoId, usuarioId, connection)
            await connection.commit()
            return criado
        } catch (error) {
            await connection.rollback()
            await removeUnusedFiles(newlyCreated)
            throw error
        } finally {
            connection.release()
        }
    }

    async atualizar(usuarioId, projetoIdRaw, dados = {}) {
        const projetoId = Number(projetoIdRaw)
        if (!Number.isInteger(projetoId) || projetoId <= 0) {
            throw { status: 400, mensagem: 'Projeto inválido.' }
        }

        const existente = await ProjetosRepository.findByIdAndUsuario(projetoId, usuarioId)
        if (!existente) {
            throw { status: 404, mensagem: 'Projeto não encontrado.' }
        }

        const titulo = typeof dados.titulo === 'string' ? dados.titulo.trim() : ''
        if (titulo.length < 2 || titulo.length > 120) {
            throw { status: 400, mensagem: 'O título do projeto deve ter entre 2 e 120 caracteres.' }
        }

        const payload = {
            titulo,
            descricao: sanitizeOptionalText(dados.descricao, 1200),
            tecnologias: normalizeTecnologias(dados.tecnologias),
            link_repo: normalizeOptionalUrl(dados.link_repo, 'repositório'),
            link_demo: normalizeOptionalUrl(dados.link_demo, 'demonstração'),
        }

        const existingUrls = new Set(existente.imagens.map((img) => img.url))
        const { finalUrls, newlyCreated } = await resolveProjectImages(dados.imagens, existingUrls)

        const connection = await pool.getConnection()
        try {
            await connection.beginTransaction()
            await ProjetosRepository.update(projetoId, usuarioId, payload, finalUrls, connection)
            const atualizado = await ProjetosRepository.findByIdAndUsuario(projetoId, usuarioId, connection)
            await connection.commit()

            const keptSet = new Set(finalUrls)
            const removed = existente.imagens
                .map((img) => img.url)
                .filter((url) => !keptSet.has(url))
            await removeUnusedFiles(removed)

            return atualizado
        } catch (error) {
            await connection.rollback()
            await removeUnusedFiles(newlyCreated)
            throw error
        } finally {
            connection.release()
        }
    }

    async excluir(usuarioId, projetoIdRaw) {
        const projetoId = Number(projetoIdRaw)
        if (!Number.isInteger(projetoId) || projetoId <= 0) {
            throw { status: 400, mensagem: 'Projeto inválido.' }
        }

        const existente = await ProjetosRepository.findByIdAndUsuario(projetoId, usuarioId)
        if (!existente) {
            throw { status: 404, mensagem: 'Projeto não encontrado.' }
        }

        await ProjetosRepository.delete(projetoId, usuarioId)
        await removeUnusedFiles(existente.imagens.map((img) => img.url))
    }
}

export default new ProjetosService()
