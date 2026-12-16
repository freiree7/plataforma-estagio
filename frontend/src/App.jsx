import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom'
import { AuthProvider, useAuth } from './contexts/AuthContext'
import { NotificationsProvider } from './contexts/NotificationsContext'
import { ProtectedRoute } from './routes/ProtectedRoute'
import { AppShell } from './layouts/AppShell'
import { PageSkeleton } from './components/ui/PageSkeleton'
import { AuthPage } from './pages/AuthPage'
import { HomeAlunoPage } from './pages/HomeAlunoPage'
import { DetalheVagaPage } from './pages/DetalheVagaPage'
import { MinhasCandidaturasPage } from './pages/MinhasCandidaturasPage'
import { VagasSalvasPage } from './pages/VagasSalvasPage'
import { PerfilAlunoPage } from './pages/PerfilAlunoPage'
import { NotificacoesPage } from './pages/NotificacoesPage'

function PlaceholderPage({ title }) {
  const { user } = useAuth()

  return (
    <div className="flex justify-center py-12">
      <div className="w-full max-w-md rounded-2xl border border-border bg-surface p-8 shadow-card">
        <p className="text-xs font-semibold uppercase tracking-wider text-ink-subtle">
          Vertex
        </p>
        <h1 className="mt-2 text-2xl font-semibold tracking-tight text-ink">
          {title}
        </h1>
        <p className="mt-2 text-[15px] leading-[1.5] text-ink-muted">
          Esta tela será implementada nas próximas etapas.
        </p>
        {user && (
          <p className="mt-4 rounded-lg bg-neutral-bg px-3 py-2 text-xs text-neutral">
            Autenticado como <strong>{user.nome}</strong> ({user.tipo})
          </p>
        )}
      </div>
    </div>
  )
}

function RootRedirect() {
  const { user, loading } = useAuth()
  if (loading) return <PageSkeleton />
  if (!user) return <Navigate to="/login" replace />
  return <Navigate to={user.tipo === 'empresa' ? '/home/empresa' : '/home/aluno'} replace />
}

export default function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <NotificationsProvider>
          <Routes>
          <Route path="/" element={<RootRedirect />} />
          <Route path="/login" element={<AuthPage />} />
          <Route path="/cadastro" element={<AuthPage />} />

          {/* Layout autenticado persistente: navbar nunca desmonta ao navegar */}
          <Route
            element={
              <ProtectedRoute>
                <AppShell />
              </ProtectedRoute>
            }
          >
            {/* Rotas do Aluno */}
            <Route
              path="/home/aluno"
              element={
                <ProtectedRoute role="aluno">
                  <HomeAlunoPage />
                </ProtectedRoute>
              }
            />
            <Route
              path="/vagas/:id"
              element={
                <ProtectedRoute role="aluno">
                  <DetalheVagaPage />
                </ProtectedRoute>
              }
            />
            <Route
              path="/minhas-candidaturas"
              element={
                <ProtectedRoute role="aluno">
                  <MinhasCandidaturasPage />
                </ProtectedRoute>
              }
            />
            <Route
              path="/vagas-salvas"
              element={
                <ProtectedRoute role="aluno">
                  <VagasSalvasPage />
                </ProtectedRoute>
              }
            />
            <Route
              path="/perfil/aluno"
              element={
                <ProtectedRoute role="aluno">
                  <PerfilAlunoPage />
                </ProtectedRoute>
              }
            />

            {/* Rotas da Empresa */}
            <Route
              path="/home/empresa"
              element={
                <ProtectedRoute role="empresa">
                  <PlaceholderPage title="Minhas vagas" />
                </ProtectedRoute>
              }
            />
            <Route
              path="/criar-vaga"
              element={
                <ProtectedRoute role="empresa">
                  <PlaceholderPage title="Criar vaga" />
                </ProtectedRoute>
              }
            />
            <Route
              path="/editar-vaga/:id"
              element={
                <ProtectedRoute role="empresa">
                  <PlaceholderPage title="Editar vaga" />
                </ProtectedRoute>
              }
            />
            <Route
              path="/vagas/:id/candidatos"
              element={
                <ProtectedRoute role="empresa">
                  <PlaceholderPage title="Candidatos da vaga" />
                </ProtectedRoute>
              }
            />
            <Route
              path="/perfil/empresa"
              element={
                <ProtectedRoute role="empresa">
                  <PlaceholderPage title="Perfil da empresa" />
                </ProtectedRoute>
              }
            />

            {/* Rotas compartilhadas */}
            <Route path="/empresas/:id" element={<PlaceholderPage title="Perfil público da empresa" />} />
            <Route path="/notificacoes" element={<NotificacoesPage />} />
          </Route>

          <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </NotificationsProvider>
      </BrowserRouter>
    </AuthProvider>
  )
}
