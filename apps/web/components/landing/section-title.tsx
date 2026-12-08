export function SectionTitle({ kicker, title, sub }: { kicker: string; title: string; sub?: string }) {
  return (
    <div className="flex flex-col items-center text-center">
      <p className="text-sm font-bold tracking-[0.3em] text-zinc-500 uppercase">{kicker}</p>
      <h2 className="mt-3 text-3xl font-black tracking-tight text-balance sm:text-4xl">
        {title}
      </h2>
      {sub ? <p className="mt-3 max-w-2xl text-zinc-400">{sub}</p> : null}
    </div>
  );
}
