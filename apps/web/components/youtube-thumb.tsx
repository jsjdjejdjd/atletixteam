"use client";

import { useState } from "react";

const YOUTUBE_ID_RE =
  /(?:youtube\.com\/(?:shorts\/|watch\?v=|embed\/|live\/)|youtu\.be\/)([A-Za-z0-9_-]{11})/;

/** Devuelve el ID de YouTube de un link (shorts, watch, embed, live o youtu.be). */
export function youtubeVideoId(url: string | null | undefined): string | null {
  if (!url) return null;
  const match = url.match(YOUTUBE_ID_RE);
  return match ? match[1] : null;
}

/**
 * Miniatura/ventanita de video de YouTube.
 * Para links directos, muestra un embed chico al hacer click (o miniatura).
 * Para búsquedas/referencias, muestra un link.
 */
export function YouTubeThumb({
  url,
  title,
  className = "",
}: {
  url: string | null | undefined;
  title?: string;
  className?: string;
}) {
  const [imgError, setImgError] = useState(false);
  const [playing, setPlaying] = useState(false);

  if (!url) return null;

  const id = youtubeVideoId(url);
  const esReferencia = /youtube\.com\/(?:results|search)\?/.test(url);
  const label = esReferencia ? "Ver referencia" : "Ver video";

  if (!id || imgError) {
    return (
      <a
        href={url}
        target="_blank"
        rel="noopener noreferrer"
        title={esReferencia ? "Buscar demostración en YouTube" : "Ver video"}
        className={`inline-flex w-fit items-center gap-1.5 rounded-md border px-2.5 py-1.5 text-xs font-medium transition ${
          esReferencia
            ? "border-amber-800 bg-amber-950/30 text-amber-200 hover:border-amber-600"
            : "border-zinc-700 text-zinc-300 hover:border-zinc-500"
        } ${className}`}
      >
        {esReferencia ? "🔎" : "▶"} {label}
      </a>
    );
  }

  if (playing) {
    return (
      <div className={`overflow-hidden rounded-lg border border-zinc-800 bg-black ${className}`}>
        <iframe
          src={`https://www.youtube.com/embed/${id}?autoplay=1&playsinline=1&rel=0`}
          title={title ? `Video: ${title}` : "Video de YouTube"}
          loading="lazy"
          allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
          allowFullScreen
          className="aspect-video w-full"
        />
      </div>
    );
  }

  return (
    <button
      type="button"
      onClick={() => setPlaying(true)}
      title={title ? `Ver video: ${title}` : "Ver video"}
      className={`group relative block w-fit overflow-hidden rounded-lg border border-zinc-800 bg-zinc-950 text-left transition hover:border-zinc-600 ${className}`}
    >
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src={`https://i.ytimg.com/vi/${id}/hqdefault.jpg`}
        alt={title ? `Miniatura del video de ${title}` : "Miniatura del video"}
        loading="lazy"
        decoding="async"
        onError={() => setImgError(true)}
        className="aspect-video w-full object-cover"
      />
      <span className="absolute inset-0 flex items-center justify-center bg-black/20 transition group-hover:bg-black/35">
        <span className="flex h-11 w-11 items-center justify-center rounded-full bg-black/70 pl-0.5 text-base text-white shadow-lg ring-1 ring-white/30">
          ▶
        </span>
      </span>
      <span className="absolute bottom-1 left-1.5 rounded bg-black/70 px-1.5 py-0.5 text-[11px] font-semibold text-white/90">
        ▶ {label}
      </span>
    </button>
  );
}
