import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { AlertCircle, ArrowRight, CheckCircle2 } from 'lucide-react'
import { Button } from '../ui/Button'
import { InputField } from '../ui/InputField'
import { PasswordInput } from '../ui/PasswordInput'
import { api } from '../../services/api'
import { useAuth } from '../../contexts/AuthContext'

export function LoginForm({ justRegistered, onSwitchToRegister }) {
  const { refreshUser, runWithTransition } = useAuth()
  const navigate = useNavigate()

  const [identificador, setIdentificador] = useState('')
  const [senha, setSenha] = useState('')
  const [fieldErrors, setFieldErrors] = useState({})
  const [submitError, setSubmitError] = useState('')
  const [shakeKey, setShakeKey] = useState(0)
  const [submitting, setSubmitting] = useState(false)

  function validateField(name, value) {
    if (name === 'identificador') {
      if (!value.trim()) return 'Informe seu e-mail ou CNPJ.'
      return ''
    }
    if (name === 'senha') {
      if (!value) return 'Informe sua senha.'
      if (value.length < 6) return 'A senha deve ter pelo menos 6 caracteres.'
      return ''
    }
    return ''
  }

  async function handleSubmit(event) {
    event.preventDefault()
    setSubmitError('')

    const idErr = validateField('identificador', identificador)
    const passErr = validateField('senha', senha)

    if (idErr || passErr) {
      setFieldErrors({ identificador: idErr, senha: passErr })
      setShakeKey((k) => k + 1)
      return
    }

    setSubmitting(true)
    try {
      const cleanId = identificador.trim()
      const data = await api.post('/api/usuarios/login', {
        identificador: cleanId,
        email: cleanId,
        senha,
      })

      const destino = data?.tipo === 'empresa' ? '/home/empresa' : '/home/aluno'
      await runWithTransition('Carregando...', async () => {
        await refreshUser()
        navigate(destino, { replace: true })
      })
    } catch (err) {
      setSubmitError(err.message || 'Não foi possível entrar. Verifique seus dados.')
      setShakeKey((k) => k + 1)
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <div>
      <header className="mb-7">
        <h2 className="text-[28px] font-semibold leading-[1.15] tracking-[-0.025em] text-ink">
          Entrar na sua conta
        </h2>
        <p className="mt-2 text-[15px] font-normal leading-[1.5] text-ink-muted">
          Use seu e-mail ou CNPJ para continuar.
        </p>
      </header>

      {justRegistered && !submitError && (
        <div
          role="status"
          className="mb-5 flex items-start gap-2.5 rounded-[10px] border border-success/25 bg-success-bg px-3.5 py-3 text-sm leading-[1.45] text-success"
        >
          <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
          <span>Conta criada com sucesso. Faça login para acessar a plataforma.</span>
        </div>
      )}

      {submitError && (
        <div
          key={shakeKey}
          role="alert"
          className="animate-error-shake mb-5 flex items-start gap-2.5 rounded-[10px] border border-danger/25 bg-danger-bg px-3.5 py-3 text-sm leading-[1.45] text-danger"
        >
          <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
          <span>{submitError}</span>
        </div>
      )}

      <form onSubmit={handleSubmit} noValidate className="space-y-2">
        <InputField
          id="login-identificador"
          name="identificador"
          type="text"
          label="E-mail ou CNPJ"
          placeholder="Insira suas credenciais"
          autoComplete="username"
          value={identificador}
          onChange={(e) => {
            setIdentificador(e.target.value)
            if (fieldErrors.identificador) {
              setFieldErrors((prev) => ({ ...prev, identificador: '' }))
            }
          }}
          onBlur={(e) =>
            setFieldErrors((prev) => ({
              ...prev,
              identificador: validateField('identificador', e.target.value),
            }))
          }
          error={fieldErrors.identificador}
          required
        />

        <PasswordInput
          id="login-password"
          name="password"
          label="Senha"
          placeholder="Digite sua senha"
          autoComplete="current-password"
          value={senha}
          onChange={(e) => {
            setSenha(e.target.value)
            if (fieldErrors.senha) {
              setFieldErrors((prev) => ({ ...prev, senha: '' }))
            }
          }}
          onBlur={(e) =>
            setFieldErrors((prev) => ({
              ...prev,
              senha: validateField('senha', e.target.value),
            }))
          }
          error={fieldErrors.senha}
          required
        />

        <div className="pt-1">
          <Button type="submit" fullWidth isLoading={submitting}>
            {submitting ? 'Entrando...' : 'Entrar na conta'}
          </Button>
        </div>
      </form>

      <footer className="mt-6 flex items-center justify-between gap-3 pt-2 text-sm">
        <span className="text-ink-muted">Não possui conta?</span>
        <button
          type="button"
          onClick={onSwitchToRegister}
          className="group inline-flex cursor-pointer items-center gap-1.5 font-medium text-ink focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ink"
        >
          <span className="relative inline-block pb-0.5">
            Criar conta
            <span
              aria-hidden="true"
              className="pointer-events-none absolute inset-x-0 bottom-0 h-px origin-left scale-x-0 bg-ink/80 opacity-0 transition-[scale,opacity] duration-600 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:scale-x-100 group-hover:opacity-100 motion-reduce:transition-none"
            />
          </span>
          <ArrowRight
            className="h-3.5 w-3.5 transition-[translate] duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:translate-x-0.5 motion-reduce:transition-none"
            strokeWidth={2}
            aria-hidden="true"
          />
        </button>
      </footer>
    </div>
  )
}
