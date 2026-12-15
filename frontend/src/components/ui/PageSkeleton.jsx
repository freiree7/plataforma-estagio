import { VertexLogo } from './VertexLogo'

/** Esqueleto completo da área logada exibido enquanto a sessão ou a página carregam. */
export function PageSkeleton() {
  return (
    <div
      aria-busy="true"
      aria-label="Carregando página"
      className="flex min-h-screen flex-col bg-canvas text-ink"
    >
      <header className="border-b border-border bg-surface">
        <div className="mx-auto flex h-16 w-full max-w-[1260px] items-center justify-between gap-6 px-4 md:px-8">
          <div className="flex items-center gap-10">
            <VertexLogo theme="light" size="md" />
            <div className="hidden items-center gap-7 md:flex">
              <div className="h-4 w-14 animate-pulse rounded-md bg-canvas-subtle" />
              <div className="h-4 w-32 animate-pulse rounded-md bg-canvas-subtle" />
              <div className="h-4 w-24 animate-pulse rounded-md bg-canvas-subtle" />
              <div className="h-4 w-12 animate-pulse rounded-md bg-canvas-subtle" />
            </div>
          </div>

          <div className="flex items-center gap-2">
            <div className="h-9 w-9 animate-pulse rounded-full bg-canvas-subtle" />
            <div className="h-9 w-9 animate-pulse rounded-full bg-canvas-subtle" />
          </div>
        </div>
      </header>

      <main className="mx-auto w-full max-w-[1260px] flex-1 px-4 py-10 md:px-8 md:py-12">
        <div className="max-w-2xl space-y-3">
          <div className="h-8 w-56 animate-pulse rounded-lg bg-canvas-subtle" />
          <div className="h-4 w-96 max-w-full animate-pulse rounded-md bg-canvas-subtle" />
        </div>

        <div className="mt-8 space-y-4">
          <div className="h-12 w-full animate-pulse rounded-xl bg-surface shadow-card" />
          <div className="flex flex-wrap gap-2.5">
            <div className="h-10 w-32 animate-pulse rounded-full bg-surface shadow-card" />
            <div className="h-10 w-32 animate-pulse rounded-full bg-surface shadow-card" />
            <div className="h-10 w-36 animate-pulse rounded-full bg-surface shadow-card" />
            <div className="h-10 w-28 animate-pulse rounded-full bg-surface shadow-card" />
          </div>
        </div>

        <div className="mt-8 grid grid-cols-1 gap-6 md:grid-cols-2">
          {Array.from({ length: 4 }).map((_, index) => (
            <div key={index} className="rounded-2xl bg-surface p-6 shadow-card">
              <div className="flex items-start justify-between gap-4">
                <div className="w-full space-y-2.5">
                  <div className="h-5 w-3/4 animate-pulse rounded-md bg-canvas-subtle" />
                  <div className="h-4 w-1/3 animate-pulse rounded-md bg-canvas-subtle" />
                </div>
                <div className="h-8 w-8 shrink-0 animate-pulse rounded-full bg-canvas-subtle" />
              </div>
              <div className="mt-5 space-y-2">
                <div className="h-4 w-1/2 animate-pulse rounded-md bg-canvas-subtle" />
                <div className="h-3.5 w-2/3 animate-pulse rounded-md bg-canvas-subtle" />
              </div>
              <div className="mt-4 h-6 w-44 animate-pulse rounded-full bg-canvas-subtle" />
              <div className="mt-6 flex items-center justify-between gap-3">
                <div className="h-9 w-28 animate-pulse rounded-[10px] bg-canvas-subtle" />
                <div className="h-9 w-32 animate-pulse rounded-[10px] bg-canvas-subtle" />
              </div>
            </div>
          ))}
        </div>
      </main>
    </div>
  )
}
