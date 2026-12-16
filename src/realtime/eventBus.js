const MAX_CONNECTIONS_PER_USER = 5
const HEARTBEAT_MS = 25000

/** Gerenciador de conexões SSE em memória por usuário, desacoplado para troca futura por Redis Pub/Sub. */
class EventBus {
    constructor() {
        this.connections = new Map()
    }

    subscribe(usuarioId, req, res) {
        const userId = Number(usuarioId)
        if (!Number.isInteger(userId) || userId <= 0) {
            res.status(401).end()
            return
        }

        res.setHeader('Content-Type', 'text/event-stream')
        res.setHeader('Cache-Control', 'no-cache, no-transform')
        res.setHeader('Connection', 'keep-alive')
        res.setHeader('X-Accel-Buffering', 'no')
        res.flushHeaders?.()
        res.write(': connected\n\n')

        let userSet = this.connections.get(userId)
        if (!userSet) {
            userSet = new Set()
            this.connections.set(userId, userSet)
        }

        while (userSet.size >= MAX_CONNECTIONS_PER_USER) {
            const oldest = userSet.values().next().value
            if (!oldest) break
            userSet.delete(oldest)
            try {
                oldest.end()
            } catch {
                // Conexão antiga já encerrada.
            }
        }

        userSet.add(res)

        const heartbeat = setInterval(() => {
            try {
                res.write(': ping\n\n')
            } catch {
                cleanup()
            }
        }, HEARTBEAT_MS)

        let cleaned = false
        const cleanup = () => {
            if (cleaned) return
            cleaned = true
            clearInterval(heartbeat)
            const set = this.connections.get(userId)
            if (set) {
                set.delete(res)
                if (set.size === 0) {
                    this.connections.delete(userId)
                }
            }
        }

        req.on('close', cleanup)
        res.on('error', cleanup)
    }

    publish(usuarioId, eventName, payload) {
        const userId = Number(usuarioId)
        const userSet = this.connections.get(userId)
        if (!userSet || userSet.size === 0) return

        const serialized = `event: ${eventName}\ndata: ${JSON.stringify(payload)}\n\n`

        for (const res of [...userSet]) {
            try {
                res.write(serialized)
            } catch {
                userSet.delete(res)
            }
        }

        if (userSet.size === 0) {
            this.connections.delete(userId)
        }
    }
}

export default new EventBus()
