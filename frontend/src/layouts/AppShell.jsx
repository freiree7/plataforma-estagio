import { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react'
import { Link, NavLink, Outlet, useLocation, useNavigate } from 'react-router-dom'
import {
  Bell,
  Bookmark,
  Briefcase,
  Building2,
  ChevronDown,
  LogOut,
  Send,
  User,
} from 'lucide-react'
import { VertexLogo } from '../components/ui/VertexLogo'
import { PopoverPanel } from '../components/ui/PopoverPanel'
import { useDismiss } from '../hooks/useDismiss'
import { useAuth } from '../contexts/AuthContext'
import { getInitials } from '../lib/format'

const NAV_ITEMS = {
  aluno: [
    { to: '/home/aluno', label: 'Vagas', icon: Briefcase },
    { to: '/minhas-candidaturas', label: 'Minhas candidaturas', icon: Send },
    { to: '/vagas-salvas', label: 'Vagas salvas', icon: Bookmark },
    { to: '/perfil/aluno', label: 'Perfil', icon: User },
  ],
  empresa: [
    { to: '/home/empresa', label: 'Minhas vagas', icon: Briefcase },
    { to: '/perfil/empresa', label: 'Perfil da empresa', icon: Building2 },
  ],
}

function NavCapsule({ items, compact = false }) {
  const { pathname } = useLocation()
  const navRef = useRef(null)
  const itemRefs = useRef(new Map())
  const [indicator, setIndicator] = useState({ left: 0, width: 0, visible: false })

  const activeItem = items.find((item) => pathname === item.to)
  const activeKey = activeItem?.to || null

  const measure = useCallback(() => {
    const navEl = navRef.current
    const activeEl = activeKey ? itemRefs.current.get(activeKey) : null
    if (!navEl || !activeEl || activeEl.offsetWidth === 0) {
      setIndicator((prev) => (prev.visible ? { ...prev, visible: false } : prev))
      return
    }
    const next = {
      left: activeEl.offsetLeft,
      width: activeEl.offsetWidth,
      visible: true,
    }
    setIndicator((prev) =>
      prev.left === next.left && prev.width === next.width && prev.visible === next.visible
        ? prev
        : next,
    )
  }, [activeKey])

  useLayoutEffect(() => {
    measure()
  }, [measure, items])

  useEffect(() => {
    const navEl = navRef.current
    if (!navEl) return undefined

    let observer
    if (typeof ResizeObserver === 'function') {
      observer = new ResizeObserver(measure)
      observer.observe(navEl)
    }
    window.addEventListener('resize', measure)
    return () => {
      observer?.disconnect()
      window.removeEventListener('resize', measure)
    }
  }, [measure])

  return (
    <nav
      ref={navRef}
      aria-label="Navegação principal"
      className={[
        'relative inline-flex items-center gap-1 rounded-full border border-white/12 bg-white/[0.06]',
        compact ? 'p-1' : 'p-1.5',
      ].join(' ')}
    >
      {/* Pílula deslizante em branco puro com sombra sobre o fundo escuro */}
      <span
        aria-hidden="true"
        style={{
          width: `${indicator.width}px`,
          transform: `translate3d(${indicator.left}px, 0, 0)`,
        }}
        className={[
          'pointer-events-none absolute left-0 rounded-full bg-surface',
          compact ? 'bottom-1 top-1' : 'bottom-1.5 top-1.5',
          'shadow-[0_6px_18px_-4px_rgb(0_0_0/0.45)]',
          'transition-[transform,width,opacity] duration-[540ms] ease-[cubic-bezier(0.22,1,0.36,1)] motion-reduce:transition-none',
          indicator.visible ? 'opacity-100' : 'opacity-0',
        ].join(' ')}
      >
        <span className="absolute bottom-1 left-1/2 h-[2px] w-5 -translate-x-1/2 rounded-full bg-ink" />
      </span>

      {items.map(({ to, label, icon: Icon }) => {
        const isActive = pathname === to
        return (
          <NavLink
            key={to}
            to={to}
            end
            ref={(el) => {
              if (el) {
                itemRefs.current.set(to, el)
              } else {
                itemRefs.current.delete(to)
              }
            }}
            className={[
              'group relative z-10 inline-flex shrink-0 items-center gap-2 rounded-full font-medium leading-[1.3]',
              compact ? 'px-3.5 py-2 text-sm' : 'px-4 py-2 text-[15px]',
              'transition-[color,scale] duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] motion-reduce:transition-none',
              'active:scale-[0.98] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white',
              isActive
                ? 'text-ink'
                : 'text-white/70 hover:scale-[1.02] hover:text-white',
            ].join(' ')}
          >
            <Icon
              className="h-[17px] w-[17px] shrink-0"
              strokeWidth={isActive ? 2 : 1.75}
              aria-hidden="true"
            />
            <span className="relative inline-grid">
              <span aria-hidden="true" className="invisible col-start-1 row-start-1 font-semibold">
                {label}
              </span>
              <span className={['col-start-1 row-start-1', isActive ? 'font-semibold' : 'font-medium'].join(' ')}>
                {label}
              </span>
              {!isActive && (
                <span
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-x-0 -bottom-0.5 h-[1.5px] origin-left scale-x-0 rounded-full bg-white/60 transition-[scale] duration-[500ms] ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:scale-x-100 motion-reduce:transition-none"
                />
              )}
            </span>
          </NavLink>
        )
      })}
    </nav>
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

  const firstName = user.nome?.trim().split(/\s+/)[0] || 'Conta'

  return (
    <div ref={ref} className="relative">
      <button
        type="button"
        onClick={() => setOpen((prev) => !prev)}
        aria-haspopup="menu"
        aria-expanded={open}
        aria-label="Abrir menu da conta"
        className="inline-flex cursor-pointer items-center gap-2.5 rounded-full border border-white/15 bg-white/[0.05] py-1 pl-1.5 pr-3.5 transition-[border-color,background-color,scale] duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] hover:border-white/35 active:scale-[0.98] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white motion-reduce:transition-none"
      >
        <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-surface text-xs font-semibold tracking-tight text-ink">
          {getInitials(user.nome)}
        </span>
        <span className="hidden max-w-[120px] truncate text-[15px] font-medium text-white sm:inline">
          {firstName}
        </span>
        <ChevronDown
          className={[
            'h-4 w-4 shrink-0 text-white/65 transition-[rotate] duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] motion-reduce:transition-none',
            open ? 'rotate-180' : '',
          ].join(' ')}
          strokeWidth={1.75}
          aria-hidden="true"
        />
      </button>

      <PopoverPanel open={open} align="right" role="menu" className="w-64 p-2">
        <div className="px-3 pb-2.5 pt-2">
          <p className="truncate text-[15px] font-semibold leading-[1.4] text-ink">
            {user.nome}
          </p>
          <p className="truncate text-xs leading-[1.4] text-ink-muted">{user.email}</p>
        </div>
        <Link
          to={profilePath}
          role="menuitem"
          onClick={() => setOpen(false)}
          className="flex items-center gap-2.5 rounded-lg px-3 py-2 text-sm font-medium text-ink-muted transition-[color,translate] duration-250 ease-[cubic-bezier(0.22,1,0.36,1)] hover:translate-x-0.5 hover:text-ink focus-visible:outline-2 focus-visible:outline-ink"
        >
          <User className="h-4 w-4 shrink-0" strokeWidth={1.75} aria-hidden="true" />
          <span>Acessar perfil</span>
        </Link>
        <button
          type="button"
          role="menuitem"
          onClick={handleLogout}
          className="flex w-full cursor-pointer items-center gap-2.5 rounded-lg px-3 py-2 text-left text-sm font-medium text-danger transition-[translate] duration-250 ease-[cubic-bezier(0.22,1,0.36,1)] hover:translate-x-0.5 focus-visible:outline-2 focus-visible:outline-danger"
        >
          <LogOut className="h-4 w-4 shrink-0" strokeWidth={1.75} aria-hidden="true" />
          <span>Sair</span>
        </button>
      </PopoverPanel>
    </div>
  )
}

export function AppShell({ children }) {
  const { user } = useAuth()
  const { pathname } = useLocation()
  const items = NAV_ITEMS[user?.tipo] || []
  const homePath = items[0]?.to || '/'
  const profilePath = user?.tipo === 'empresa' ? '/perfil/empresa' : '/perfil/aluno'
  const isNotificationsActive = pathname === '/notificacoes'

  return (
    <div className="flex min-h-screen flex-col bg-canvas text-ink">
      <header className="bg-ink text-white shadow-[0_8px_24px_-12px_rgb(17_17_17/0.45)]">
        <div className="mx-auto grid h-20 w-full max-w-[1260px] grid-cols-[1fr_auto_1fr] items-center gap-6 px-4 md:px-8">
          <Link
            to={homePath}
            aria-label="Vertex, página inicial"
            className="justify-self-start rounded-md transition-opacity duration-300 hover:opacity-85 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-white"
          >
            <VertexLogo theme="dark" size="lg" />
          </Link>

          <div className="hidden justify-self-center lg:flex">
            <NavCapsule items={items} />
          </div>

          <div className="col-start-3 flex items-center justify-end gap-3 justify-self-end">
            <Link
              to="/notificacoes"
              aria-label="Notificações"
              className={[
                'relative flex h-10 w-10 items-center justify-center rounded-full border transition-[color,border-color,background-color,box-shadow,scale] duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] hover:scale-105 active:scale-95 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white motion-reduce:transition-none',
                isNotificationsActive
                  ? 'border-surface bg-surface text-ink shadow-[0_6px_16px_-4px_rgb(0_0_0/0.4)]'
                  : 'border-white/15 bg-white/[0.05] text-white/75 hover:border-white/35 hover:text-white',
              ].join(' ')}
            >
              <Bell className="h-[19px] w-[19px]" strokeWidth={isNotificationsActive ? 2 : 1.75} aria-hidden="true" />
            </Link>
            {user && <AccountMenu user={user} profilePath={profilePath} />}
          </div>
        </div>

        <div className="mx-auto flex w-full max-w-[1260px] items-center overflow-x-auto px-4 pb-3.5 md:px-8 lg:hidden">
          <NavCapsule items={items} compact />
        </div>
      </header>

      <main className="mx-auto w-full max-w-[1260px] flex-1 px-4 py-10 md:px-8 md:py-12">
        <div key={pathname} className="route-enter">
          {children ?? <Outlet />}
        </div>
      </main>
    </div>
  )
}
