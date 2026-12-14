import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom'
import { AuthProvider, useAuth } from './contexts/AuthContext'
import { ProtectedRoute } from './routes/ProtectedRoute'
import { AuthPage } from './pages/AuthPage'
import { HomeAlunoPage } from './pages/HomeAlunoPage'
import { PerfilAlunoPage } from './pages/PerfilAlunoPage'
import { PageSkeleton } from './components/ui/PageSkeleton'

function PlaceholderPage({ title }) {
  const { user } = useAuth()

  return (
    <main className="flex min-h-screen items-center justify-center bg-canvas px-4">
      <div className="w-full max-w-md rounded-xl border border-border bg-surface p-8">
        <p className="text-xs font-medium uppercase tracking-wider text-ink-muted">
          Vertex
        </p>
        <h1 className="mt-2 text-2xl font-semibold tracking-tight text-ink">
          {title}
        </h1>
        <p className="mt-2 text-sm text-ink-muted">
          Ambiente React + Vite + Tailwind pronto para receber as telas do Stitch.
        </p>
        {user && (
          <p className="mt-4 rounded-lg bg-neutral-bg px-3 py-2 text-xs text-neutral">
            Autenticado como <strong>{user.nome}</strong> ({user.tipo})
          </p>
        )}
      </div>
    </main>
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
        <Routes>
          <Route path="/" element={<RootRedirect />} />
          <Route path="/login" element={<AuthPage />} />
          <Route path="/cadastro" element={<AuthPage />} />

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
                <PlaceholderPage title="Detalhe da vaga" />
              </ProtectedRoute>
            }
          />
          <Route
            path="/minhas-candidaturas"
            element={
              <ProtectedRoute role="aluno">
                <PlaceholderPage title="Minhas candidaturas" />
              </ProtectedRoute>
            }
          />
          <Route
            path="/vagas-salvas"
            element={
              <ProtectedRoute role="aluno">
                <PlaceholderPage title="Vagas salvas" />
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

          {/* Rotas compartilhadas (autenticadas) */}
          <Route
            path="/empresas/:id"
            element={
              <ProtectedRoute>
                <PlaceholderPage title="Perfil público da empresa" />
              </ProtectedRoute>
            }
          />
          <Route
            path="/notificacoes"
            element={
              <ProtectedRoute>
                <PlaceholderPage title="Notificações" />
              </ProtectedRoute>
            }
          />

          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </BrowserRouter>
    </AuthProvider>
  )
}
