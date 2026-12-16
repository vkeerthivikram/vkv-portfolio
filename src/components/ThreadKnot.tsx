// Project a trefoil into the page, painting the farthest rings first so
// each loop passes over one neighbour and under the other.
const rings = Array.from({ length: 288 }, (_, i) => {
  const t = (i * Math.PI * 2) / 288;
  const x = 76 * (Math.sin(t) + 2 * Math.sin(2 * t));
  const y = 76 * (Math.cos(t) - 2 * Math.cos(2 * t));
  const angle = Math.atan2(
    4 * Math.sin(2 * t) - Math.sin(t),
    4 * Math.cos(2 * t) + Math.cos(t),
  );
  return {
    // Keep near-ties in the same DOM order across JS engines during hydration.
    depth: Math.round(10000 * Math.sin(3 * t)),
    transform: `translate(${x.toFixed(2)} ${y.toFixed(2)}) rotate(${((angle * 180) / Math.PI).toFixed(2)})`,
  };
}).sort((a, b) => a.depth - b.depth);

export default function ThreadKnot() {
  return (
    <figure className="hero-figure" aria-hidden="true">
      <svg viewBox="-310 -270 620 540">
        <defs>
          <linearGradient id="thread" x1="0" y1="0" x2="1" y2="1">
            <stop stopColor="var(--cool)" />
            <stop offset=".45" stopColor="var(--accent)" />
            <stop offset="1" stopColor="var(--rose)" />
          </linearGradient>
        </defs>
        <g
          id="weave"
          transform="translate(0 16) rotate(-16)"
          stroke="url(#thread)"
          strokeWidth="1.8"
          fill="var(--background)"
          fillOpacity=".12"
        >
          {rings.map(({ transform }, i) => (
            <ellipse key={i} rx="38" ry="69" transform={transform} />
          ))}
        </g>
      </svg>
    </figure>
  );
}
