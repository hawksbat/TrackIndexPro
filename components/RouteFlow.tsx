export function RouteFlow({ phase, delivered }: { phase: number; delivered: boolean }) {
  const pulseX = phase <= 2 ? 40 : phase <= 4 ? 150 : 262;
  const pulseY = phase <= 2 ? 25 : phase <= 4 ? 65 : 105;
  const pulseColor = delivered ? "#16a34a" : "black";

  return (
    <div className="rounded-3xl border border-black/10 bg-white/70 p-6 backdrop-blur-xl">
      <p className="mb-4 text-xs uppercase tracking-[0.2em] text-black/60">Route logistique</p>
      <svg viewBox="0 0 300 135" preserveAspectRatio="xMidYMid meet" className="h-36 w-full">
        <defs>
          <linearGradient id="trackLine" x1="0" x2="1">
            <stop offset="0%" stopColor={delivered ? "rgba(22,163,74,0.65)" : "rgba(0,0,0,0.75)"} />
            <stop offset="100%" stopColor={delivered ? "rgba(22,163,74,0.35)" : "rgba(0,0,0,0.25)"} />
          </linearGradient>
        </defs>

        <path d="M40 25 L150 65 L262 105" fill="none" stroke="url(#trackLine)" strokeWidth="2" strokeLinecap="round" />

        {[{ x: 40, y: 25, label: "Chine" }, { x: 150, y: 65, label: "Europe" }, { x: 262, y: 105, label: "France" }].map((node, index) => (
          <g key={node.label}>
            <circle
              cx={node.x}
              cy={node.y}
              r="13"
              fill="white"
              stroke={delivered && index === 2 ? "rgba(22,163,74,0.55)" : "rgba(0,0,0,0.28)"}
              strokeWidth="2"
            />
            <text x={node.x} y={node.y + 28} textAnchor="middle" fontSize="12" fill="rgba(0,0,0,0.75)">
              {node.label}
            </text>
          </g>
        ))}

        <circle cx={pulseX} cy={pulseY} r="7" fill={pulseColor} className="animate-[pulse_1.8s_ease-in-out_infinite]" />
      </svg>
    </div>
  );
}
