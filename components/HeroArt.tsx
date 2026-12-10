/** Original vector illustration of a kabaddi raid on a court (no third-party imagery). */
export function HeroArt({ className = "" }: { className?: string }) {
  return (
    <svg viewBox="0 0 640 420" className={className} role="img" aria-labelledby="hero-art-title">
      <title id="hero-art-title">Illustration of a raider reaching for the baulk line while three defenders form a chain on a kabaddi court</title>
      <defs>
        <linearGradient id="court" x1="0" x2="1" y1="0" y2="1">
          <stop offset="0" stopColor="#F47721" stopOpacity=".95" />
          <stop offset="1" stopColor="#B44D0A" stopOpacity=".95" />
        </linearGradient>
        <radialGradient id="glow" cx=".5" cy=".3" r=".7">
          <stop offset="0" stopColor="#fff" stopOpacity=".35" />
          <stop offset="1" stopColor="#fff" stopOpacity="0" />
        </radialGradient>
      </defs>
      <g transform="translate(320 250) skewX(-18) translate(-260 -150)">
        <rect width="520" height="300" rx="18" fill="url(#court)" />
        <rect width="520" height="300" rx="18" fill="url(#glow)" />
        <g stroke="#fff" strokeOpacity=".85" strokeWidth="3" fill="none">
          <rect x="10" y="10" width="500" height="280" rx="10" />
          <line x1="260" y1="10" x2="260" y2="290" strokeWidth="5" />
          <line x1="165" y1="10" x2="165" y2="290" />
          <line x1="355" y1="10" x2="355" y2="290" />
          <line x1="120" y1="10" x2="120" y2="290" strokeDasharray="10 8" />
          <line x1="400" y1="10" x2="400" y2="290" strokeDasharray="10 8" />
        </g>
      </g>
      {/* defenders chain */}
      <g fill="#10182B">
        {[[392, 180], [432, 205], [470, 232]].map(([x, y], i) => (
          <g key={i} transform={`translate(${x} ${y})`}>
            <circle r="13" cy="-34" />
            <path d="M-12 -18 h24 l6 30 h-10 l-2 26 h-12 l-2 -26 h-10z" />
            <path d="M-12 -10 l-18 14 M12 -10 l18 14" stroke="#10182B" strokeWidth="8" strokeLinecap="round" />
          </g>
        ))}
      </g>
      {/* raider */}
      <g transform="translate(250 190) rotate(-14)" fill="#fff">
        <circle r="15" cx="6" cy="-46" />
        <path d="M-10 -28 h30 l4 36 h-12 l-6 40 h-14 l2 -40 h-10z" />
        <path d="M18 -20 l46 -12" stroke="#fff" strokeWidth="9" strokeLinecap="round" />
        <path d="M-6 -20 l-30 22" stroke="#fff" strokeWidth="9" strokeLinecap="round" />
        <path d="M-4 48 l-38 30" stroke="#fff" strokeWidth="10" strokeLinecap="round" />
      </g>
      <g fill="#F47721">
        <circle cx="548" cy="70" r="6" opacity=".9" />
        <circle cx="80" cy="360" r="4" opacity=".7" />
      </g>
    </svg>
  );
}
