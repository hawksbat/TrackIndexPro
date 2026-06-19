"use client";

import { useEffect, useMemo, useState } from "react";
import type { ProviderConfig } from "@/lib/types";

const MAX_PROVIDERS = 5;
const DEFAULTS: ProviderConfig[] = [
  { name: "Provider 1", url: "http://193.112.141.69:8082/en/trackIndex.htm" },
  { name: "Provider 2", url: "http://www.666post.com:8082/en/trackIndex.htm" },
  { name: "Provider 3", url: "http://111.230.53.56:8082/en/trackIndex.htm" },
];

export default function AdminPage() {
  const [code, setCode] = useState("");
  const [granted, setGranted] = useState(false);
  const [providers, setProviders] = useState<ProviderConfig[]>(DEFAULTS);
  const [message, setMessage] = useState("");

  useEffect(() => {
    if (!granted) {
      return;
    }

    const load = async () => {
      const response = await fetch("/api/providers");
      const payload = (await response.json()) as { providers: ProviderConfig[] };
      if (response.ok && Array.isArray(payload.providers)) {
        setProviders(payload.providers);
      }
    };

    void load();
  }, [granted]);

  const canAdd = useMemo(() => providers.length < MAX_PROVIDERS, [providers.length]);

  const login = () => {
    if (code === "7472") {
      setGranted(true);
      setMessage("");
      return;
    }

    setGranted(false);
    setMessage("Code invalide.");
  };

  const save = async () => {
    const response = await fetch("/api/providers", {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ code, providers }),
    });

    const payload = (await response.json()) as { providers?: ProviderConfig[]; error?: string };
    if (!response.ok) {
      setMessage(payload.error || "Erreur de sauvegarde.");
      return;
    }

    if (payload.providers) {
      setProviders(payload.providers);
    }
    setMessage("Providers sauvegardes.");
  };

  return (
    <main className="mx-auto w-[min(1400px,98%)] py-12">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-3xl font-semibold tracking-tight">Administration providers</h1>
        <a
          href="/"
          className="inline-flex items-center rounded-full border border-black bg-black px-5 py-2 text-xs font-medium uppercase tracking-[0.13em] text-white transition hover:bg-white hover:text-black"
        >
          Retour accueil
        </a>
      </div>
      <p className="mt-2 text-sm text-black/65">Code d acces requis: 7472</p>

      {!granted && (
        <section className="mt-8 rounded-3xl border border-black/10 bg-white/70 p-6 backdrop-blur-xl">
          <label className="text-sm font-medium">Code admin</label>
          <div className="mt-3 flex gap-3">
            <input
              value={code}
              onChange={(event) => setCode(event.target.value)}
              type="password"
              className="h-12 w-full rounded-xl border border-black/15 px-4 outline-none focus:border-black"
            />
            <button
              type="button"
              onClick={login}
              className="h-12 rounded-xl border border-black bg-black px-6 text-sm text-white transition hover:bg-white hover:text-black"
            >
              Acceder
            </button>
          </div>
        </section>
      )}

      {granted && (
        <section className="mt-8 rounded-3xl border border-black/10 bg-white/70 p-6 backdrop-blur-xl">
          <div className="space-y-4">
            {providers.map((provider, index) => (
              <div key={`${provider.name}-${index}`} className="grid gap-3 rounded-2xl border border-black/10 p-4 md:grid-cols-[1fr_2fr_auto]">
                <input
                  value={provider.name}
                  onChange={(event) => {
                    const next = [...providers];
                    next[index] = { ...next[index], name: event.target.value };
                    setProviders(next);
                  }}
                  placeholder="Nom provider"
                  className="h-11 rounded-lg border border-black/15 px-3 outline-none focus:border-black"
                />
                <input
                  value={provider.url}
                  onChange={(event) => {
                    const next = [...providers];
                    next[index] = { ...next[index], url: event.target.value };
                    setProviders(next);
                  }}
                  placeholder="URL"
                  className="h-11 rounded-lg border border-black/15 px-3 outline-none focus:border-black"
                />
                <button
                  type="button"
                  onClick={() => setProviders(providers.filter((_, i) => i !== index))}
                  className="h-11 rounded-lg border border-black/20 px-4 text-sm transition hover:border-black"
                >
                  Supprimer
                </button>
              </div>
            ))}
          </div>

          <div className="mt-6 flex flex-wrap gap-3">
            <button
              type="button"
              onClick={() => canAdd && setProviders([...providers, { name: `Provider ${providers.length + 1}`, url: "" }])}
              disabled={!canAdd}
              className="h-11 rounded-xl border border-black/20 px-5 text-sm transition hover:border-black disabled:cursor-not-allowed disabled:opacity-45"
            >
              Ajouter provider
            </button>
            <button
              type="button"
              onClick={() => void save()}
              className="h-11 rounded-xl border border-black bg-black px-5 text-sm text-white transition hover:bg-white hover:text-black"
            >
              Sauvegarder
            </button>
          </div>
        </section>
      )}

      {message && <p className="mt-4 text-sm text-black/70">{message}</p>}
    </main>
  );
}
