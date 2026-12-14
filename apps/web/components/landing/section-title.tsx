export function SectionTitle({
  kicker,
  title,
  sub,
  as: Tag = "h2",
}: {
  kicker: string;
  title: string;
  sub?: string;
  /** La primera sección de cada página pública usa h1. */
  as?: "h1" | "h2";
}) {
  return (
    <div className="flex flex-col items-center text-center">
      <p className="text-sm font-bold tracking-[0.3em] text-zinc-400 uppercase">{kicker}</p>
      <Tag className="mt-3 text-3xl font-black tracking-tight text-balance sm:text-4xl">
        {title}
      </Tag>
      {sub ? <p className="mt-3 max-w-2xl text-zinc-400">{sub}</p> : null}
    </div>
  );
}
