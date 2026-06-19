import Image from "next/image";

export function PremiumBanner() {
  return (
    <a
      href="https://strikejersey.fr"
      target="_blank"
      rel="noreferrer"
      className="group relative mx-auto mt-5 flex w-[min(1520px,98%)] items-center justify-center overflow-hidden rounded-2xl border border-black/10 bg-white/60 px-4 py-3 backdrop-blur-xl transition duration-300 hover:border-black/20"
    >
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_10%_20%,rgba(0,0,0,0.08),transparent_45%),radial-gradient(circle_at_90%_80%,rgba(0,0,0,0.08),transparent_45%)] opacity-60" />
      <div className="absolute -left-20 top-0 h-full w-20 animate-[sweep_3.6s_ease-in-out_infinite] bg-white/60 blur-md" />
      <div className="relative flex items-center gap-4">
        <Image
          src="https://i.ibb.co/KczKmB66/Adobe-Express-file.png"
          alt="Strike Jersey"
          width={42}
          height={42}
          className="h-10 w-10 rounded-full object-cover ring-1 ring-black/10"
        />
        <div className="text-center">
          <p className="text-[10px] font-semibold uppercase tracking-[0.34em] text-black/65">Partenaire premium</p>
          <p className="text-sm font-semibold tracking-[0.11em] text-black">STRIKE JERSEY</p>
        </div>
      </div>
    </a>
  );
}
