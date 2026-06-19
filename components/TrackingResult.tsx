import type { TrackingResult as TrackingResultType } from "@/lib/types";
import { ProgressTimeline } from "./ProgressTimeline";
import { RouteFlow } from "./RouteFlow";

function normalizeCountryLabel(country: string): string {
  const upper = country.trim().toUpperCase();
  if (upper === "FR") {
    return "France";
  }

  return country;
}

function PrettyStatus({ text, delivered }: { text: string; delivered: boolean }) {
  return (
    <div
      className={`relative overflow-hidden rounded-[2.2rem] border px-6 py-8 backdrop-blur-xl md:px-10 md:py-12 ${
        delivered
          ? "border-emerald-300/65 bg-emerald-50/85 shadow-[0_0_0_1px_rgba(16,185,129,0.15),0_14px_45px_rgba(16,185,129,0.18)]"
          : "border-black/15 bg-white/80"
      }`}
    >
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_10%_15%,rgba(0,0,0,0.08),transparent_45%)]" />
      {delivered && (
        <div className="absolute right-5 top-5 flex items-center gap-2 rounded-full bg-emerald-600/12 px-3 py-1 text-xs font-medium text-emerald-800">
          <span className="inline-flex h-2.5 w-2.5 rounded-full bg-emerald-500 animate-pulse" />
          Livraison terminee
        </div>
      )}
      <p className={`relative text-[11px] uppercase tracking-[0.25em] ${delivered ? "text-emerald-800/70" : "text-black/50"}`}>Statut actuel</p>
      <h2
        className={`relative mt-4 text-4xl font-semibold uppercase leading-[1.05] tracking-tight md:text-6xl ${
          delivered ? "text-emerald-800" : "text-black"
        }`}
      >
        {text}
      </h2>
    </div>
  );
}

function isDeliveredEvent(status: string): boolean {
  const normalized = status
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "");

  return /\blivre\b|\blivree\b|delivered|boite aux lettres|boite a lettres/.test(normalized);
}

export function TrackingResult({ data }: { data: TrackingResultType }) {
  const delivered = data.phase === 6;

  return (
    <section className="space-y-6 animate-[fadeIn_0.5s_ease]">
      <div className="grid gap-6 xl:grid-cols-[1.35fr_1fr]">
        <PrettyStatus text={data.currentStatus} delivered={delivered} />

        <div className="relative overflow-hidden rounded-[2rem] border border-black/10 bg-white/80 p-6 backdrop-blur-2xl md:p-8">
          <div className="absolute inset-0 bg-[radial-gradient(circle_at_0%_0%,rgba(0,0,0,0.08),transparent_38%)]" />
          <div className="relative flex h-full flex-col justify-between gap-8">
            <div>
              <p className="text-[11px] uppercase tracking-[0.25em] text-black/50">Destinataire</p>
              <h3 className="mt-2 text-4xl font-semibold tracking-tight text-black md:text-5xl">
                {data.consigneeName || "Nom non disponible"}
              </h3>
            </div>

            <div className="grid gap-4 text-sm text-black/80 sm:grid-cols-2">
              <p>
                <span className="block text-[11px] uppercase tracking-[0.2em] text-black/50">Numero de suivi</span>
                {data.trackingNumber}
              </p>
              {data.country && (
                <p>
                  <span className="block text-[11px] uppercase tracking-[0.2em] text-black/50">Pays</span>
                  {normalizeCountryLabel(data.country)}
                </p>
              )}
              {data.referenceNumber && (
                <p>
                  <span className="block text-[11px] uppercase tracking-[0.2em] text-black/50">Reference</span>
                  {data.referenceNumber}
                </p>
              )}
              {data.packagesCount !== null && (
                <p>
                  <span className="block text-[11px] uppercase tracking-[0.2em] text-black/50">Nombre de colis</span>
                  {data.packagesCount}
                </p>
              )}
            </div>

            {data.handedToLocalCarrier && data.localCarrierUrl && (
              <a
                href={data.localCarrierUrl}
                target="_blank"
                rel="noreferrer"
                className="inline-flex w-fit items-center rounded-full border border-black bg-black px-6 py-3 text-sm font-medium text-white transition hover:bg-white hover:text-black"
              >
                Suivre chez Colissimo
              </a>
            )}
          </div>
        </div>
      </div>

      <div className="grid gap-6 xl:grid-cols-2">
        <ProgressTimeline phase={data.phase} delivered={delivered} />
        <RouteFlow phase={data.phase} delivered={delivered} />
      </div>

      <div className={`rounded-3xl border p-6 backdrop-blur-xl ${delivered ? "border-emerald-300/60 bg-emerald-50/55" : "border-black/10 bg-white/75"}`}>
        <p className="mb-4 text-xs uppercase tracking-[0.2em] text-black/60">Historique complet</p>
        <div className="space-y-4">
          {data.events.map((event, index) => (
            <article
              key={`${event.date}-${event.location}-${index}`}
              className={`grid gap-2 border-l pl-4 md:grid-cols-[180px_1fr_1.5fr] md:items-start ${
                delivered && index === 0 && isDeliveredEvent(event.status)
                  ? "border-emerald-500 bg-emerald-100/65 py-2 pr-2 rounded-r-xl animate-[deliveredGlow_2s_ease-in-out_infinite]"
                  : "border-black/20"
              }`}
            >
              <p className="text-sm text-black/65">{event.date}</p>
              <p className="text-sm font-medium text-black/80">{event.location}</p>
              <p className="text-sm text-black">{event.status}</p>
            </article>
          ))}
          {data.events.length === 0 && <p className="text-sm text-black/60">Aucun evenement detaille disponible.</p>}
        </div>
      </div>
    </section>
  );
}
