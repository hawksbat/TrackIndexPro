import { getStageLabels } from "@/lib/shipment-stage";

export function ProgressTimeline({ phase, delivered }: { phase: number; delivered: boolean }) {
  const labels = getStageLabels();

  return (
    <div className="rounded-3xl border border-black/10 bg-white/75 p-6 backdrop-blur-xl">
      <p className="mb-5 text-xs uppercase tracking-[0.2em] text-black/60">Etapes</p>
      <ol className="grid grid-cols-2 gap-3 sm:grid-cols-3">
        {labels.map((label, index) => {
          const number = index + 1;
          const active = number <= phase;
          const isFinal = number === 6;
          const finalDone = delivered && isFinal;

          return (
            <li
              key={label}
              className={`rounded-2xl border px-3 py-3 transition min-h-16 ${
                active ? (delivered ? "border-emerald-300/80 bg-emerald-50/70" : "border-black/20 bg-white") : "border-black/10 bg-white/60"
              }`}
            >
              <div className="flex items-start gap-3">
              <div
                className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-full border text-xs font-semibold ${
                  finalDone
                    ? "border-emerald-600 bg-emerald-600 text-white shadow-[0_0_0_4px_rgba(16,185,129,0.15)]"
                    : active
                    ? "border-black bg-black text-white"
                    : "border-black/20 bg-white text-black/60"
                }`}
              >
                {number}
              </div>
              <span className={`text-[13px] leading-tight break-words whitespace-normal ${active ? "text-black" : "text-black/50"}`}>{label}</span>
              </div>
            </li>
          );
        })}
      </ol>
    </div>
  );
}
