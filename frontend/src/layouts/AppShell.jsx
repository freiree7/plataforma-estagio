import { useRef, useState } from 'react'
import { Link, NavLink, useNavigate } from 'react-router-dom'
import { Bell } from 'lucide-react'
import { VertexLogo } from '../components/ui/VertexLogo'
import { PopoverPanel } from '../components/ui/PopoverPanel'
import { useDismiss } from '../hooks/useDismiss'
import { useAuth } from '../contexts/AuthContext'
import { getInitials } from '../lib/format'

const NAV_ITEMS = {
  aluno: [
    { to: '/home/aluno', label: 'Vagas' },
    { to: '/minhas-candidaturas', label: 'Minhas candidaturas' },
    { to: '/vagas-salvas', label: 'Vagas salvas' },
    { to: '/perfil/aluno', label: 'Perfil' },
  ],
  empresa: [
    { to: '/home/empresa', label: 'Minhas vagas' },
    { to: '/perfil/empresa', label: 'Perfil da empresa' },
  ],
}

function NavItem({ to, label }) {
  return (
    <NavLink
      to={to}
      end
      className={({ isActive }) =>
        [
          'group relative shrink-0 rounded-sm py-1 text-sm font-medium leading-[1.4] transition-colors duration-300 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-ink',
          isActive ? 'text-ink' : 'text-ink-muted hover:text-ink',
        ].join(' ')
      }
    >
      {({ isActive }) => (
        <>
          {label}
          <span
            aria-hidden="true"
            className={[
              'pointer-events-none absolute inset-x-0 -bottom-0.5 h-px origin-left bg-ink transition-[scale] duration-600 ease-[cubic-bezier(0.22,1,0.36,1)] motion-reduce:transition-none',
              isActive ? 'scale-x-100' : 'scale-x-0 group-hover:scale-x-100',
            ].join(' ')}
          />
        </>
      )}
    </NavLink>
  )
}

function AccountMenu({ user, profilePath }) {
  const { logout, runWithTransition } = useAuth()
  const navigate = useNavigate()
  const [open, setOpen] = useState(false)
  const ref = useRef(null)

  useDismiss(ref, open, () => setOpen(false))

  async function handleLogout() {
    setOpen(false)
    await runWithTransition('Saindo...', async () => {
      await logout()
      navigate('/login', { replace: true })
    })
  }

  return (
    <div ref={ref} className="relative">
      <button
        type="button"
        onClick={() => setOpen((prev) => !prev)}
        aria-haspopup="menu"
        aria-expanded={open}
        aria-label="Abrir menu da conta"
        className="flex h-9 w-9 cursor-pointer items-center justify-center rounded-full bg-ink text-xs font-semibold tracking-tight text-white transition-[scale,box-shadow] duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] hover:scale-105 hover:shadow-[var(--shadow-button-hover)] active:scale-95 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ink motion-reduce:transition-none"
      >
        {getInitials(user.nome)}
      </button>

      <PopoverPanel open={open} align="right" role="menu" className="w-60 p-1.5">
        <div className="px-3 pb-2.5 pt-2">
          <p className="truncate text-sm font-semibold leading-[1.4] text-ink">
            {user.nome}
          </p>
          <p className="truncate text-xs leading-[1.4] text-ink-muted">{user.email}</p>
        </div>
        <Link
          to={profilePath}
          role="menuitem"
          onClick={() => setOpen(false)}
          className="block rounded-lg px-3 py-2 text-sm text-ink-muted transition-[color,translate] duration-250 ease-[cubic-bezier(0.22,1,0.36,1)] hover:translate-x-0.5 hover:text-ink focus-visible:outline-2 focus-visible:outline-ink"
        >
          Acessar perfil
        </Link>
        <button
          type="button"
          role="menuitem"
          onClick={handleLogout}
          className="block w-full cursor-pointer rounded-lg px-3 py-2 text-left text-sm text-danger transition-[translate] duration-250 ease-[cubic-bezier(0.22,1,0.36,1)] hover:translate-x-0.5 focus-visible:outline-2 focus-visible:outline-danger"
        >
          Sair
        </button>
      </PopoverPanel>
    </div>
  )
}

export function AppShell({ children }) {
  const { user } = useAuth()
  const items = NAV_ITEMS[user?.tipo] || []
  const homePath = items[0]?.to || '/'
  const profilePath = user?.tipo === 'empresa' ? '/perfil/empresa' : '/perfil/aluno'

  return (
    <div className="flex min-h-screen flex-col bg-canvas text-ink">
      <header className="border-b border-border bg-surface">
        <div className="mx-auto flex h-16 w-full max-w-[1100px] items-center justify-between gap-6 px-4 md:px-8">
          <div className="flex items-center gap-10">
            <Link
              to={homePath}
              aria-label="Vertex, página inicial"
              className="rounded-md transition-opacity duration-300 hover:opacity-80 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-ink"
            >
              <VertexLogo theme="light" size="md" />
            </Link>
            <nav aria-label="Navegação principal" className="hidden items-center gap-7 md:flex">
              {items.map((item) => (
                <NavItem key={item.to} {...item} />
              ))}
            </nav>
          </div>

          <div className="flex items-center gap-2">
            <Link
              to="/notificacoes"
              aria-label="Notificações"
              className="flex h-9 w-9 items-center justify-center rounded-full text-ink-muted transition-[color,scale] duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] hover:scale-110 hover:text-ink active:scale-95 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ink motion-reduce:transition-none"
            >
              <Bell className="h-[19px] w-[19px]" strokeWidth={1.6} aria-hidden="true" />
            </Link>
            {user && <AccountMenu user={user} profilePath={profilePath} />}
          </div>
        </div>

        <nav
          aria-label="Navegação principal"
          className="mx-auto flex w-full max-w-[1100px] items-center gap-6 overflow-x-auto px-4 pb-3 md:hidden"
        >
          {items.map((item) => (
            <NavItem key={item.to} {...item} />
          ))}
        </nav>
      </header>

      <main className="mx-auto w-full max-w-[1100px] flex-1 px-4 py-10 md:px-8 md:py-12">
        {children}
      </main>
    </div>
  )
}
