/** Pure CSS stand-in for the 3D scene: soft signal glow + a few static nodes. */
export function StaticFallback() {
  return (
    <div aria-hidden="true" className="absolute inset-0">
      <div className="absolute inset-[8%] rounded-full bg-[radial-gradient(circle_at_50%_50%,color-mix(in_srgb,var(--signal)_20%,transparent),transparent_62%)]" />
      <svg viewBox="0 0 100 100" className="absolute inset-0 h-full w-full opacity-40">
        <g stroke="var(--signal)" strokeWidth="0.15" strokeOpacity="0.5">
          <line x1="22" y1="38" x2="50" y2="28" />
          <line x1="22" y1="38" x2="50" y2="58" />
          <line x1="22" y1="66" x2="50" y2="58" />
          <line x1="50" y1="28" x2="78" y2="44" />
          <line x1="50" y1="58" x2="78" y2="44" />
          <line x1="50" y1="58" x2="78" y2="70" />
        </g>
        <g fill="var(--signal)">
          {[
            [22, 38],
            [22, 66],
            [50, 28],
            [50, 58],
            [78, 44],
            [78, 70],
          ].map(([cx, cy]) => (
            <circle key={`${cx}-${cy}`} cx={cx} cy={cy} r="0.9" />
          ))}
        </g>
      </svg>
    </div>
  );
}
