import type { Faq } from "@/lib/faqs";

export function FaqList({ items }: { items: Faq[] }) {
  return (
    <div className="flex flex-col gap-3">
      {items.map((item) => (
        <details
          key={item.q}
          className="group rounded-2xl border border-zinc-800 bg-zinc-900/40 p-5 transition open:border-zinc-700 open:bg-zinc-900/60"
        >
          <summary className="cursor-pointer list-none font-bold text-zinc-100">
            <span className="flex items-center justify-between gap-4">
              {item.q}
              <span
                aria-hidden="true"
                className="text-lg leading-none text-zinc-400 transition group-open:rotate-45"
              >
                +
              </span>
            </span>
          </summary>
          <p className="mt-3 text-sm leading-relaxed text-zinc-400">{item.a}</p>
        </details>
      ))}
    </div>
  );
}
