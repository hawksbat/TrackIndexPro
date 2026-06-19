"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import type { TrackingResult } from "@/lib/types";
import { TrackingResult as ResultPanel } from "./TrackingResult";

type Props = {
  initialTrackingNumber?: string;
  showTopNav?: boolean;
  compact?: boolean;
};

type ApiSuccess = {
  found: true;
  data: TrackingResult;
};

type ApiError = {
  found?: false;
  error?: string;
  message?: string;
};

function ResultSkeleton() {
  return (
    <div className="space-y-5 animate-pulse">
      <div className="h-44 rounded-[2rem] bg-gradient-to-r from-black/5 via-black/10 to-black/5 bg-[length:220%_100%] animate-[shimmer_1.4s_linear_infinite]" />
      <div className="grid gap-5 md:grid-cols-2">
        <div className="h-44 rounded-3xl bg-gradient-to-r from-black/5 via-black/10 to-black/5 bg-[length:220%_100%] animate-[shimmer_1.4s_linear_infinite]" />
        <div className="h-44 rounded-3xl bg-gradient-to-r from-black/5 via-black/10 to-black/5 bg-[length:220%_100%] animate-[shimmer_1.4s_linear_infinite]" />
      </div>
      <div className="h-72 rounded-3xl bg-gradient-to-r from-black/5 via-black/10 to-black/5 bg-[length:220%_100%] animate-[shimmer_1.4s_linear_infinite]" />
    </div>
  );
}

export function TrackingSearch({ initialTrackingNumber = "", showTopNav = true, compact = false }: Props) {
  const [trackingNumber, setTrackingNumber] = useState(initialTrackingNumber);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState("");
  const [data, setData] = useState<TrackingResult | null>(null);

  const canSearch = useMemo(() => trackingNumber.trim().length >= 8, [trackingNumber]);

  const runSearch = useCallback(async (number: string) => {
    if (number.trim().length < 8) {
      return;
    }

    setIsLoading(true);
    setError("");

    try {
      const response = await fetch("/api/track", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ trackingNumber: number.trim() }),
      });

      const payload = (await response.json()) as ApiSuccess | ApiError;

      if (!response.ok || !("found" in payload && payload.found)) {
        const failure = payload as ApiError;
        setData(null);
        setError(failure.error || failure.message || "Suivi introuvable pour ce numero.");
        return;
      }

      setData(payload.data);
    } catch {
      setData(null);
      setError("Le service de suivi est indisponible temporairement.");
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    if (!canSearch) {
      return;
    }

    const timer = window.setTimeout(() => {
      void runSearch(trackingNumber);
    }, 450);

    return () => window.clearTimeout(timer);
  }, [trackingNumber, canSearch, runSearch]);

  return (
    <div className={`mx-auto ${compact ? "w-full pb-4" : "w-[min(1520px,98%)] pb-16"}`}>
      <section className={`relative overflow-hidden rounded-[2.2rem] border border-black/10 bg-white/70 backdrop-blur-2xl ${compact ? "mt-0 p-4 md:p-5" : "mt-8 p-6 md:p-10"}`}>
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_top_right,rgba(0,0,0,0.08),transparent_50%),radial-gradient(circle_at_bottom_left,rgba(0,0,0,0.06),transparent_45%)]" />
        <div className="relative">
          <div className="flex items-center justify-between gap-3">
            <p className="text-xs uppercase tracking-[0.25em] text-black/60">TrackIndexPro</p>
            {showTopNav && (
              <div className="flex items-center gap-2">
                <a
                  href="/"
                  className="inline-flex items-center rounded-full border border-black/20 bg-white/75 px-4 py-2 text-xs font-medium uppercase tracking-[0.14em] text-black transition hover:border-black hover:bg-black hover:text-white"
                >
                  Accueil
                </a>
                <a
                  href="/embed"
                  className="inline-flex items-center rounded-full border border-black/20 bg-white/75 px-4 py-2 text-xs font-medium uppercase tracking-[0.14em] text-black transition hover:border-black hover:bg-black hover:text-white"
                >
                  Embed code
                </a>
                <a
                  href="/admin"
                  className="inline-flex items-center rounded-full border border-black bg-black px-4 py-2 text-xs font-medium uppercase tracking-[0.14em] text-white transition hover:bg-white hover:text-black"
                >
                  Admin sources
                </a>
              </div>
            )}
          </div>
          <h1 className={`mt-3 max-w-3xl font-semibold tracking-tight text-black ${compact ? "text-2xl md:text-3xl" : "text-3xl md:text-5xl"}`}>
            Suivi instantane de colis international
          </h1>

          <div className="mt-8 flex flex-col gap-3 md:flex-row">
            <input
              value={trackingNumber}
              onChange={(event) => setTrackingNumber(event.target.value.toUpperCase())}
              placeholder="Entrez votre numero de suivi"
              className="h-14 w-full rounded-2xl border border-black/15 bg-white/75 px-5 text-base text-black outline-none transition focus:border-black"
              aria-label="Numero de suivi"
            />
            <button
              type="button"
              onClick={() => void runSearch(trackingNumber)}
              disabled={!canSearch || isLoading}
              className="h-14 rounded-2xl border border-black bg-black px-8 text-sm font-medium uppercase tracking-[0.12em] text-white transition hover:bg-white hover:text-black disabled:cursor-not-allowed disabled:opacity-45"
            >
              Suivre le colis
            </button>
          </div>
          <p className="mt-3 text-sm text-black/55">Recherche instantanee active des que le numero est saisi.</p>
        </div>
      </section>

      <section className={compact ? "mt-4" : "mt-8"}>
        {isLoading && <ResultSkeleton />}
        {!isLoading && error && <p className="rounded-2xl border border-black/15 bg-white/75 px-5 py-4 text-sm text-black/75">{error}</p>}
        {!isLoading && data && <ResultPanel data={data} />}
      </section>
    </div>
  );
}
