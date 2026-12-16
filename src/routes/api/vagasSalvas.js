import { Router } from 'express'
import VagasSalvasController from '../../controllers/vagasSalvas.controller.js'
import auth from '../../middlewares/auth.js'

const router = Router()

router.get('/', auth('aluno'), VagasSalvasController.listar)
router.post('/:vagaId', auth('aluno'), VagasSalvasController.salvar)
router.delete('/:vagaId', auth('aluno'), VagasSalvasController.remover)

export default router
