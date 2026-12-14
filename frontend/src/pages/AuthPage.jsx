import { useEffect, useRef, useState } from 'react'
import { Navigate, useLocation, useNavigate } from 'react-router-dom'
import {
  Building2,
  GraduationCap,
  ListChecks,
  Send,
  Target,
} from 'lucide-react'
import { LoginForm } from '../components/auth/LoginForm'
import { CadastroForm } from '../components/auth/CadastroForm'
import { VertexLogo } from '../components/ui/VertexLogo'
import { useAuth } from '../contexts/AuthContext'

const LOGIN_FEATURES = [
  {
    icon: Target,
    title: 'Match de habilidades',
    description:
      'Veja quantas habilidades obrigatórias da vaga combinam com o seu perfil.',
  },
  {
    icon: Send,
    title: 'Candidatura direta',
    description:
      'Envie seu perfil completo e uma mensagem opcional em poucos segundos.',
  },
  {
    icon: ListChecks,
    title: 'Acompanhamento transparente',
    description:
      'Consulte em um só lugar cada candidatura em análise, aprovada ou rejeitada.',
  },
]

const REGISTER_PROFILES = [
  {
    icon: GraduationCap,
    title: 'Para estudantes',
    description:
      'Cadastre suas habilidades por categoria, compare aderência nas vagas e acompanhe suas candidaturas.',
  },
  {
    icon: Building2,
    title: 'Para empresas',
    description:
      'Publique estágios definindo requisitos obrigatórios e diferenciais e avalie candidatos com clareza.',
  },
]

export function AuthPage() {
  const { user, loading: authLoading } = useAuth()
  const location = useLocation()
  const navigate = useNavigate()

  const mode = location.pathname === '/cadastro' ? 'cadastro' : 'login'
  const isCadastro = mode === 'cadastro'

  const prevModeRef = useRef(mode)
  const [hasSwitched, setHasSwitched] = useState(false)
  const [justRegistered, setJustRegistered] = useState(
    Boolean(location.state?.registered),
  )

  useEffect(() => {
    if (prevModeRef.current !== mode) {
      setHasSwitched(true)
      prevModeRef.current = mode
    }
  }, [mode])

  useEffect(() => {
    if (location.state?.registered) {
      setJustRegistered(true)
    }
  }, [location.state])

  if (!authLoading && user) {
    const dest = user.tipo === 'empresa' ? '/home/empresa' : '/home/aluno'
    return <Navigate to={dest} replace />
  }

  function goToMode(nextMode) {
    if (nextMode === mode) return
    if (nextMode === 'cadastro') {
      setJustRegistered(false)
    }
    navigate(nextMode === 'cadastro' ? '/cadastro' : '/login')
  }

  function handleRegistered() {
    setJustRegistered(true)
    navigate('/login', { replace: true, state: { registered: true } })
  }

  const formMotionClass = hasSwitched
    ? isCadastro
      ? 'auth-swap-next'
      : 'auth-swap-prev'
    : ''

  return (
    <div className="min-h-screen w-full bg-auth-canvas text-ink lg:grid lg:grid-cols-[46%_54%]">

      <aside
        aria-label="Sobre a Vertex"
        className="relative hidden min-h-screen flex-col justify-between overflow-hidden bg-ink p-11 text-white lg:flex xl:p-16"
      >

        <img
          src="/images/auth-login.jpg"
          alt="Estudantes e jovens profissionais trabalhando juntos em escritório"
          loading="eager"
          className={[
            'pointer-events-none absolute inset-0 h-full w-full transform-gpu object-cover grayscale contrast-[1.04]',
            'transition-[opacity,scale] duration-700 ease-[cubic-bezier(0.22,1,0.36,1)] motion-reduce:transition-none',
            isCadastro ? 'scale-[1.03] opacity-0' : 'scale-100 opacity-100',
          ].join(' ')}
        />
        <img
          src="/images/auth-register.jpg"
          alt="Estudante com notebook e equipe de recrutamento em reunião"
          loading="eager"
          className={[
            'pointer-events-none absolute inset-0 h-full w-full transform-gpu object-cover grayscale contrast-[1.04]',
            'transition-[opacity,scale] duration-700 ease-[cubic-bezier(0.22,1,0.36,1)] motion-reduce:transition-none',
            isCadastro ? 'scale-100 opacity-100' : 'scale-[1.03] opacity-0',
          ].join(' ')}
        />


        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0"
          style={{
            background:
              'linear-gradient(180deg, rgb(14 14 14 / 0.62) 0%, rgb(14 14 14 / 0.72) 34%, rgb(14 14 14 / 0.82) 72%, rgb(14 14 14 / 0.86) 100%)',
          }}
        />


        <div className="group relative z-10 inline-flex w-fit items-center gap-4 [text-shadow:0_1px_10px_rgb(0_0_0/0.45)]">
          <button
            type="button"
            onClick={() => goToMode('login')}
            className="shrink-0 cursor-pointer transition-[scale,opacity] duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:scale-[1.04] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-white motion-reduce:transition-none"
          >
            <VertexLogo theme="dark" size="lg" />
          </button>
          <span
            className="h-6 w-px shrink-0 bg-white/35 transition-[scale,background-color] duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:scale-y-115 group-hover:bg-white/70 motion-reduce:transition-none"
            aria-hidden="true"
          />
          <p className="max-w-[270px] font-display text-sm font-medium leading-[1.35] tracking-[-0.01em] text-white/90 transition-[translate,color] duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:translate-x-[3px] group-hover:text-white motion-reduce:transition-none">
            O ponto de encontro entre estagiário e empresa
          </p>
        </div>


        <div
          key={mode}
          className={[
            'relative z-10 my-auto max-w-[480px] py-8 [text-shadow:0_1px_12px_rgb(0_0_0/0.35)]',
            hasSwitched ? 'auth-editorial-swap' : '',
          ].join(' ')}
        >
          {isCadastro ? (
            <>
              <h1 className="text-[42px] font-semibold leading-[1.08] tracking-[-0.03em] text-white xl:text-[48px]">
                Habilidades primeiro. Vagas depois.
              </h1>
              <p className="mt-5 text-[17px] font-normal leading-[1.55] text-white/90">
                Cadastre o que você sabe ou o que a sua vaga exige. A plataforma
                calcula a compatibilidade automaticamente.
              </p>

              <div className="mt-11 grid grid-cols-1 gap-7 sm:grid-cols-2">
                {REGISTER_PROFILES.map(({ icon: Icon, title, description }) => (
                  <div key={title} className="group space-y-2.5">
                    <Icon
                      className="h-[19px] w-[19px] text-white transition-[scale] duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:scale-105 motion-reduce:transition-none"
                      strokeWidth={1.5}
                      aria-hidden="true"
                    />
                    <h2 className="text-[15px] font-semibold leading-[1.35] text-white">
                      <span className="relative inline-block pb-1">
                        {title}
                        <span
                          aria-hidden="true"
                          className="pointer-events-none absolute inset-x-0 bottom-0 h-px origin-left scale-x-0 bg-white/85 opacity-0 transition-[scale,opacity] duration-600 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:scale-x-100 group-hover:opacity-100 motion-reduce:transition-none"
                        />
                      </span>
                    </h2>
                    <p className="text-[14px] font-normal leading-[1.55] text-white/84">
                      {description}
                    </p>
                  </div>
                ))}
              </div>
            </>
          ) : (
            <>
              <h1 className="text-[42px] font-semibold leading-[1.08] tracking-[-0.03em] text-white xl:text-[48px]">
                Estágio certo, antes mesmo da candidatura.
              </h1>
              <p className="mt-5 text-[17px] font-normal leading-[1.55] text-white/90">
                Compare suas habilidades com os requisitos de cada oportunidade
                e acompanhe o retorno da empresa no mesmo lugar.
              </p>

              <ul className="mt-11 space-y-6">
                {LOGIN_FEATURES.map(({ icon: Icon, title, description }) => (
                  <li key={title} className="group flex items-start gap-3.5">
                    <Icon
                      className="mt-0.5 h-[19px] w-[19px] shrink-0 text-white transition-[scale] duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:scale-105 motion-reduce:transition-none"
                      strokeWidth={1.5}
                      aria-hidden="true"
                    />
                    <div>
                      <p className="text-[15px] font-semibold leading-[1.35] text-white">
                        <span className="relative inline-block pb-1">
                          {title}
                          <span
                            aria-hidden="true"
                            className="pointer-events-none absolute inset-x-0 bottom-0 h-px origin-left scale-x-0 bg-white/85 opacity-0 transition-[scale,opacity] duration-600 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:scale-x-100 group-hover:opacity-100 motion-reduce:transition-none"
                          />
                        </span>
                      </p>
                      <p className="mt-1 text-[14px] font-normal leading-[1.55] text-white/84">
                        {description}
                      </p>
                    </div>
                  </li>
                ))}
              </ul>
            </>
          )}
        </div>


        <div className="h-4" aria-hidden="true" />
      </aside>


      <main className="flex min-h-screen w-full flex-col justify-between bg-canvas px-6 py-8 sm:px-10 lg:justify-center lg:px-14">

        <div className="mb-6 lg:hidden">
          <button
            type="button"
            onClick={() => goToMode('login')}
            className="cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-ink"
          >
            <VertexLogo theme="light" size="sm" />
          </button>
        </div>

        <div className="mx-auto my-auto w-full max-w-[600px]">
          <section
            aria-label={isCadastro ? 'Formulário de cadastro' : 'Formulário de login'}
            className="overflow-hidden rounded-[16px] bg-surface p-7 shadow-card-elevated sm:p-9"
          >

            <div
              role="tablist"
              aria-label="Alternar entre entrar e criar conta"
              className="relative mb-7 grid grid-cols-2 rounded-[10px] bg-canvas-subtle p-1"
            >
              <span
                aria-hidden="true"
                style={{ transform: `translateX(${isCadastro ? '100%' : '0%'})` }}
                className="pointer-events-none absolute inset-y-1 left-1 w-[calc(50%-4px)] rounded-[7px] bg-surface shadow-[0_2px_6px_-1px_rgb(28_25_23/0.12),0_0_0_1px_rgb(28_25_23/0.06)] transition-transform duration-700 ease-[cubic-bezier(0.22,1,0.36,1)] motion-reduce:transition-none"
              />
              <button
                type="button"
                role="tab"
                aria-selected={!isCadastro}
                onClick={() => goToMode('login')}
                className={[
                  'relative z-10 min-h-9 cursor-pointer rounded-[7px] px-3 py-1.5 text-[13px] font-medium leading-[1.4]',
                  'transition-colors duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ink',
                  !isCadastro ? 'text-ink' : 'text-ink-muted hover:text-ink',
                ].join(' ')}
              >
                Entrar
              </button>
              <button
                type="button"
                role="tab"
                aria-selected={isCadastro}
                onClick={() => goToMode('cadastro')}
                className={[
                  'relative z-10 min-h-9 cursor-pointer rounded-[7px] px-3 py-1.5 text-[13px] font-medium leading-[1.4]',
                  'transition-colors duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ink',
                  isCadastro ? 'text-ink' : 'text-ink-muted hover:text-ink',
                ].join(' ')}
              >
                Criar conta
              </button>
            </div>


            <div key={mode} className={formMotionClass}>
              {isCadastro ? (
                <CadastroForm
                  onRegistered={handleRegistered}
                  onSwitchToLogin={() => goToMode('login')}
                />
              ) : (
                <LoginForm
                  justRegistered={justRegistered}
                  onSwitchToRegister={() => goToMode('cadastro')}
                />
              )}
            </div>
          </section>
        </div>

        <div className="h-4 lg:hidden" aria-hidden="true" />
      </main>
    </div>
  )
}
