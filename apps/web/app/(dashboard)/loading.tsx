export default function DashboardLoading() {
  return (
    <div className="animate-pulse" aria-label="Cargando" role="status">
      <div className="flex flex-col gap-8">
        <section>
          <div className="h-4 w-40 rounded bg-zinc-800/70" />
          <div className="mt-3 h-9 w-64 rounded-lg bg-zinc-800/70" />
          <div className="mt-3 h-4 w-full max-w-md rounded bg-zinc-800/40" />
        </section>

        <section className="grid grid-cols-1 gap-4 sm:grid-cols-3">
          {[0, 1, 2].map((i) => (
            <div
              key={i}
              className="rounded-2xl border border-zinc-800 bg-zinc-900/40 p-5"
            >
              <div className="h-3 w-24 rounded bg-zinc-800/60" />
              <div className="mt-3 h-8 w-16 rounded bg-zinc-800/70" />
            </div>
          ))}
        </section>

        <section className="rounded-2xl border border-zinc-800 bg-zinc-900/40 p-6">
          <div className="h-5 w-36 rounded bg-zinc-800/70" />
          <div className="mt-5 flex flex-col gap-3">
            {[0, 1, 2, 3].map((i) => (
              <div key={i} className="flex items-center gap-4">
                <div className="h-12 w-12 shrink-0 rounded-xl bg-zinc-800/60" />
                <div className="flex-1">
                  <div className="h-4 w-1/2 rounded bg-zinc-800/60" />
                  <div className="mt-2 h-3 w-1/3 rounded bg-zinc-800/40" />
                </div>
              </div>
            ))}
          </div>
        </section>
      </div>
    </div>
  );
}
