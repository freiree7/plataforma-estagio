import { Router } from 'express'
import NotificacoesController from '../../controllers/notificacoes.controller.js'
import auth from '../../middlewares/auth.js'

const router = Router()

router.get('/', auth(), NotificacoesController.listar)
router.patch('/lidas', auth(), NotificacoesController.marcarTodasComoLidas)
router.patch('/:id/lida', auth(), NotificacoesController.marcarComoLida)

export default router
