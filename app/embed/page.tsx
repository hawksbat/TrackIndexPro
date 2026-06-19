"use client";

import { useMemo, useState } from "react";

function buildEmbedCode(origin: string, tracking: string, height: number): string {
  const url = `${origin}/embed/widget${tracking ? `?tracking=${encodeURIComponent(tracking)}` : ""}`;

  return `<iframe\n  src="${url}"\n  width="100%"\n  height="${height}"\n  style="border:0;border-radius:20px;overflow:hidden;"\n  loading="lazy"\n  referrerpolicy="no-referrer-when-downgrade"\n></iframe>`;
}

export default function EmbedPage() {
  const [tracking, setTracking] = useState("");
  const [height, setHeight] = useState(920);
  const [copied, setCopied] = useState(false);

  const origin = typeof window !== "undefined" ? window.location.origin : "https://votre-domaine.com";

  const embedCode = useMemo(() => buildEmbedCode(origin, tracking.trim(), height), [origin, tracking, height]);

  const previewSrc = useMemo(
    () => `${origin}/embed/widget${tracking.trim() ? `?tracking=${encodeURIComponent(tracking.trim())}` : ""}`,
    [origin, tracking],
  );

  const copy = async () => {
    await navigator.clipboard.writeText(embedCode);
    setCopied(true);
    window.setTimeout(() => setCopied(false), 1700);
  };

  return (
    <main className="mx-auto w-[min(1520px,98%)] py-8">
      <section className="rounded-[2.2rem] border border-black/10 bg-white/70 p-6 backdrop-blur-2xl md:p-8">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <p className="text-xs uppercase tracking-[0.25em] text-black/60">Embed</p>
            <h1 className="mt-2 text-3xl font-semibold tracking-tight text-black md:text-4xl">Code embed TrackIndexPro</h1>
            <p className="mt-2 text-sm text-black/60">Copiez ce code dans Payhip Custom Embed Code (ou tout autre site).</p>
          </div>
          <div className="flex items-center gap-2">
            <a
              href="/"
              className="inline-flex items-center rounded-full border border-black/20 bg-white/75 px-4 py-2 text-xs font-medium uppercase tracking-[0.14em] text-black transition hover:border-black hover:bg-black hover:text-white"
            >
              Accueil
            </a>
            <a
              href="/admin"
              className="inline-flex items-center rounded-full border border-black bg-black px-4 py-2 text-xs font-medium uppercase tracking-[0.14em] text-white transition hover:bg-white hover:text-black"
            >
              Admin sources
            </a>
          </div>
        </div>

        <div className="mt-6 grid gap-4 md:grid-cols-[1fr_180px_auto]">
          <label className="text-sm text-black/70">
            Tracking pre-rempli (optionnel)
            <input
              value={tracking}
              onChange={(event) => setTracking(event.target.value.toUpperCase())}
              className="mt-2 h-12 w-full rounded-xl border border-black/15 bg-white/80 px-4 text-base text-black outline-none focus:border-black"
              placeholder="6A06461878738"
            />
          </label>

          <label className="text-sm text-black/70">
            Hauteur iframe
            <input
              type="number"
              min={620}
              max={1800}
              value={height}
              onChange={(event) => setHeight(Number(event.target.value) || 920)}
              className="mt-2 h-12 w-full rounded-xl border border-black/15 bg-white/80 px-4 text-base text-black outline-none focus:border-black"
            />
          </label>

          <button
            type="button"
            onClick={() => void copy()}
            className="h-12 self-end rounded-xl border border-black bg-black px-6 text-sm font-medium uppercase tracking-[0.12em] text-white transition hover:bg-white hover:text-black"
          >
            {copied ? "Code copie" : "Copier le code"}
          </button>
        </div>

        <textarea
          readOnly
          value={embedCode}
          className="mt-5 h-44 w-full rounded-2xl border border-black/10 bg-white/85 p-4 font-mono text-xs text-black outline-none"
        />
      </section>

      <section className="mt-6 rounded-[2rem] border border-black/10 bg-white/70 p-4 backdrop-blur-2xl md:p-6">
        <p className="mb-4 text-xs uppercase tracking-[0.25em] text-black/60">Apercu iframe</p>
        <iframe
          src={previewSrc}
          title="Apercu embed TrackIndexPro"
          width="100%"
          height={Math.min(height, 980)}
          style={{ border: 0, borderRadius: 20, overflow: "hidden" }}
          loading="lazy"
        />
      </section>
    </main>
  );
}
