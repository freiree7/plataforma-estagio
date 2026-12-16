import { Router } from 'express'
import auth from '../../middlewares/auth.js'
import eventBus from '../../realtime/eventBus.js'

const router = Router()

router.get('/', auth(), (req, res) => {
    eventBus.subscribe(req.usuario.id, req, res)
})

export default router
