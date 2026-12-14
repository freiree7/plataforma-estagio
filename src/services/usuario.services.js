import bcrypt from 'bcrypt'
import jwt from 'jsonwebtoken'
import UsuariosRepository from '../repositories/usuarios.repository.js'

class UsuariosService {

    async cadastrar({ nome, email, senha, tipo, cnpj }) {

        const tiposValidos = ['aluno', 'empresa']
        if (!nome || !email || !senha || !tipo || !tiposValidos.includes(tipo)) {
            throw { status: 400, mensagem: 'Campos obrigatórios não preenchidos' }
        }

        const emailLimpo = String(email).trim().toLowerCase()
        const cnpjLimpo = typeof cnpj === 'string' ? cnpj.replace(/\D/g, '') : ''

        if (tipo === 'empresa' && !cnpjLimpo) {
            throw { status: 400, mensagem: 'CNPJ é obrigatório para empresa' }
        }

        if (tipo === 'empresa' && cnpjLimpo.length !== 14) {
            throw { status: 400, mensagem: 'CNPJ inválido — deve conter 14 dígitos' }
        }

        const emailExistente = await UsuariosRepository.findByEmail(emailLimpo)
        if (emailExistente) {
            throw { status: 400, mensagem: 'Email já cadastrado' }
        }

        if (tipo === 'empresa') {
            const cnpjExistente = await UsuariosRepository.findByCNPJ(cnpjLimpo)
            if (cnpjExistente) {
                throw { status: 400, mensagem: 'CNPJ já cadastrado' }
            }
        }

        const senhaCrypt = await bcrypt.hash(senha.trim(), 10)

        await UsuariosRepository.create({
            nome: String(nome).trim(),
            email: emailLimpo,
            senha: senhaCrypt,
            tipo,
            cnpj: tipo === 'empresa' ? cnpjLimpo : null
        })
    }

    async login({ identificador, senha }) {

        if (!identificador || !senha) {
            throw { status: 400, mensagem: 'Campos obrigatórios não preenchidos' }
        }

        const candidatos = await UsuariosRepository.findByIdentifier(identificador)

        if (!candidatos || candidatos.length === 0) {
            throw { status: 401, mensagem: 'Usuário não encontrado' }
        }

        let usuarioLogin = null
        for (const candidato of candidatos) {
            const senhaValida = await bcrypt.compare(senha.trim(), candidato.senha)
            if (senhaValida) {
                usuarioLogin = candidato
                break
            }
        }

        if (!usuarioLogin) {
            throw { status: 401, mensagem: 'E-mail, CNPJ ou senha inválidos' }
        }

        const token = jwt.sign(
            { id: usuarioLogin.id, tipo: usuarioLogin.tipo },
            process.env.JWT_SECRET,
            { expiresIn: '8h' }
        )

        return { token, tipo: usuarioLogin.tipo }
    }

    async buscarPorId(id) {
        const usuario = await UsuariosRepository.findById(id)
        if (!usuario) {
            throw { status: 404, mensagem: 'Usuário não encontrado' }
        }
        return usuario
    }
}

export default new UsuariosService()
