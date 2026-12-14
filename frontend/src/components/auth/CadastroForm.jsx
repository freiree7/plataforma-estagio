import { useState } from 'react'
import { AlertCircle, ArrowLeft } from 'lucide-react'
import { Button } from '../ui/Button'
import { InputField } from '../ui/InputField'
import { PasswordInput } from '../ui/PasswordInput'
import { SegmentedControl } from '../ui/SegmentedControl'
import { api } from '../../services/api'

const ACCOUNT_OPTIONS = [
  { value: 'aluno', label: 'Sou aluno' },
  { value: 'empresa', label: 'Sou empresa' },
]

function formatCnpj(raw) {
  const digits = raw.replace(/\D/g, '').slice(0, 14)
  return digits
    .replace(/^(\d{2})(\d)/, '$1.$2')
    .replace(/^(\d{2})\.(\d{3})(\d)/, '$1.$2.$3')
    .replace(/\.(\d{3})(\d)/, '.$1/$2')
    .replace(/(\d{4})(\d)/, '$1-$2')
}

function formatRa(raw) {
  return raw.replace(/\D/g, '').slice(0, 10)
}

export function CadastroForm({ onRegistered, onSwitchToLogin }) {
  const [tipo, setTipo] = useState('aluno')
  const [hasSwitchedTipo, setHasSwitchedTipo] = useState(false)
  const [documento, setDocumento] = useState('')
  const [nome, setNome] = useState('')
  const [email, setEmail] = useState('')
  const [senha, setSenha] = useState('')
  const [fieldErrors, setFieldErrors] = useState({})
  const [submitError, setSubmitError] = useState('')
  const [shakeKey, setShakeKey] = useState(0)
  const [submitting, setSubmitting] = useState(false)

  const isEmpresa = tipo === 'empresa'

  function validateField(field, value, currentTipo = tipo) {
    if (field === 'documento') {
      const digits = value.replace(/\D/g, '')
      if (!digits) {
        return currentTipo === 'empresa' ? 'Informe o CNPJ da empresa.' : 'Informe o seu RA.'
      }
      if (currentTipo === 'aluno' && digits.length !== 10) {
        return 'O RA deve conter exatamente 10 dígitos.'
      }
      if (currentTipo === 'empresa' && digits.length !== 14) {
        return 'O CNPJ deve conter exatamente 14 dígitos.'
      }
      return ''
    }

    if (field === 'nome') {
      const trimmed = value.trim()
      if (!trimmed) {
        return currentTipo === 'empresa'
          ? 'Informe o nome da empresa.'
          : 'Informe seu nome completo.'
      }
      if (trimmed.length < 3) {
        return 'Deve possuir pelo menos 3 caracteres.'
      }
      if (currentTipo === 'aluno' && !/^[A-Za-zÀ-ÿ\s]+$/.test(trimmed)) {
        return 'O nome não deve conter números ou símbolos.'
      }
      return ''
    }

    if (field === 'email') {
      const trimmed = value.trim()
      if (!trimmed) return 'O e-mail é obrigatório.'
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmed)) {
        return 'Informe um e-mail válido.'
      }
      return ''
    }

    if (field === 'senha') {
      if (!value) return 'Crie uma senha de acesso.'
      if (value.length < 6) return 'A senha deve ter pelo menos 6 caracteres.'
      return ''
    }

    return ''
  }

  function handleTipoChange(nextTipo) {
    if (nextTipo === tipo) return
    setHasSwitchedTipo(true)
    setTipo(nextTipo)
    setDocumento('')
    setFieldErrors((prev) => ({ ...prev, documento: '', nome: '' }))
    setSubmitError('')
  }

  function handleDocumentoChange(e) {
    const raw = e.target.value
    setDocumento(isEmpresa ? formatCnpj(raw) : formatRa(raw))
    if (fieldErrors.documento) {
      setFieldErrors((prev) => ({ ...prev, documento: '' }))
    }
  }

  async function handleSubmit(event) {
    event.preventDefault()
    setSubmitError('')

    const errors = {
      documento: validateField('documento', documento),
      nome: validateField('nome', nome),
      email: validateField('email', email),
      senha: validateField('senha', senha),
    }

    if (Object.values(errors).some(Boolean)) {
      setFieldErrors(errors)
      setShakeKey((k) => k + 1)
      return
    }

    setSubmitting(true)
    try {
      const digits = documento.replace(/\D/g, '')
      await api.post('/api/usuarios/cadastro', {
        nome: nome.trim(),
        email: email.trim(),
        senha,
        tipo,
        ra: tipo === 'aluno' ? digits : null,
        cnpj: tipo === 'empresa' ? digits : null,
      })

      onRegistered()
    } catch (err) {
      setSubmitError(err.message || 'Não foi possível concluir o cadastro.')
      setShakeKey((k) => k + 1)
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <div>
      <header className="mb-6">
        <h2 className="text-[28px] font-semibold leading-[1.15] tracking-[-0.025em] text-ink">
          Criar sua conta
        </h2>
        <p className="mt-2 text-[15px] font-normal leading-[1.5] text-ink-muted">
          Escolha o tipo de perfil e preencha seus dados.
        </p>
      </header>

      {submitError && (
        <div
          key={shakeKey}
          role="alert"
          className="animate-error-shake mb-4 flex items-start gap-2.5 rounded-[10px] border border-danger/25 bg-danger-bg px-3.5 py-3 text-sm leading-[1.45] text-danger"
        >
          <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
          <span>{submitError}</span>
        </div>
      )}

      <form onSubmit={handleSubmit} noValidate className="space-y-1.5">
        <SegmentedControl
          name="tipo-conta"
          label="Tipo de conta"
          options={ACCOUNT_OPTIONS}
          value={tipo}
          onChange={handleTipoChange}
          className="pb-4"
        />

        <div
          key={tipo}
          className={[
            'space-y-1.5',
            hasSwitchedTipo
              ? isEmpresa
                ? 'auth-fields-next'
                : 'auth-fields-prev'
              : '',
          ].join(' ')}
        >
          <InputField
            id="cadastro-documento"
            name="documento"
            type="text"
            inputMode="numeric"
            label={isEmpresa ? 'CNPJ' : 'RA'}
            placeholder={isEmpresa ? '00.000.000/0001-00' : '0000000000'}
            helperText={isEmpresa ? '14 dígitos numéricos' : '10 dígitos numéricos'}
            value={documento}
            onChange={handleDocumentoChange}
            onBlur={(e) =>
              setFieldErrors((prev) => ({
                ...prev,
                documento: validateField('documento', e.target.value),
              }))
            }
            error={fieldErrors.documento}
            required
          />

          <InputField
            id="cadastro-nome"
            name="nome"
            type="text"
            label={isEmpresa ? 'Nome da empresa' : 'Nome completo'}
            placeholder={isEmpresa ? 'Ex: TechNew Soluções' : 'Ex: Felipe Ferreira'}
            autoComplete="name"
            value={nome}
            onChange={(e) => {
              setNome(e.target.value)
              if (fieldErrors.nome) {
                setFieldErrors((prev) => ({ ...prev, nome: '' }))
              }
            }}
            onBlur={(e) =>
              setFieldErrors((prev) => ({
                ...prev,
                nome: validateField('nome', e.target.value),
              }))
            }
            error={fieldErrors.nome}
            required
          />

          <InputField
            id="cadastro-email"
            name="email"
            type="email"
            label="E-mail"
            placeholder={isEmpresa ? 'talentos@empresa.com.br' : 'voce@email.com'}
            autoComplete="email"
            value={email}
            onChange={(e) => {
              setEmail(e.target.value)
              if (fieldErrors.email) {
                setFieldErrors((prev) => ({ ...prev, email: '' }))
              }
            }}
            onBlur={(e) =>
              setFieldErrors((prev) => ({
                ...prev,
                email: validateField('email', e.target.value),
              }))
            }
            error={fieldErrors.email}
            required
          />

          <PasswordInput
            id="cadastro-password"
            name="password"
            label="Senha"
            placeholder="Crie uma senha"
            helperText="Mínimo de 6 caracteres"
            autoComplete="new-password"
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
        </div>

        <div className="pt-1">
          <Button type="submit" fullWidth isLoading={submitting}>
            {submitting ? 'Criando conta...' : 'Criar conta'}
          </Button>
        </div>
      </form>

      <footer className="mt-5 flex items-center justify-between gap-3 pt-2 text-sm">
        <span className="text-ink-muted">Já possui conta?</span>
        <button
          type="button"
          onClick={onSwitchToLogin}
          className="group inline-flex cursor-pointer items-center gap-1.5 font-medium text-ink focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ink"
        >
          <ArrowLeft
            className="h-3.5 w-3.5 transition-[translate] duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:-translate-x-0.5 motion-reduce:transition-none"
            strokeWidth={2}
            aria-hidden="true"
          />
          <span className="relative inline-block pb-0.5">
            Entrar na conta
            <span
              aria-hidden="true"
              className="pointer-events-none absolute inset-x-0 bottom-0 h-px origin-left scale-x-0 bg-ink/80 opacity-0 transition-[scale,opacity] duration-600 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:scale-x-100 group-hover:opacity-100 motion-reduce:transition-none"
            />
          </span>
        </button>
      </footer>
    </div>
  )
}
