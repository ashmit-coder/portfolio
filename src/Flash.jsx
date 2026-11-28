// Fine-line tattoo "flash": single-weight linework with a little dotwork.

// Small seeded RNG so the dotwork is identical on every render.
function rng(seed) {
  return () => {
    seed |= 0;
    seed = (seed + 0x6d2b79f5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

// Random dots inside triangle ABC (dotwork shading).
function stipple([ax, ay], [bx, by], [cx, cy], n, seed, r = 0.7) {
  const rand = rng(seed);
  return Array.from({ length: n }, (_, i) => {
    let u = rand(), v = rand();
    if (u + v > 1) { u = 1 - u; v = 1 - v; }
    const x = ax + u * (bx - ax) + v * (cx - ax);
    const y = ay + u * (by - ay) + v * (cy - ay);
    return <circle key={i} cx={x.toFixed(2)} cy={y.toFixed(2)} r={r} className="ink-dot" />;
  });
}

// Four-point sparkle, the classic flash filler.
const sparkle = (x, y, s) =>
  `M${x} ${y - s} Q${x} ${y} ${x + s} ${y} Q${x} ${y} ${x} ${y + s} Q${x} ${y} ${x - s} ${y} Q${x} ${y} ${x} ${y - s} Z`;

const Spark = ({ x, y, s = 4 }) => <path d={sparkle(x, y, s)} className="ink-accent" />;

/* ---------- individual pieces ---------- */

function Compass() {
  const ticks = Array.from({ length: 24 }, (_, i) => {
    const a = (i * Math.PI) / 12;
    const r2 = i % 6 === 0 ? 41 : 38;
    return (
      <line key={i}
        x1={50 + 35 * Math.cos(a)} y1={50 + 35 * Math.sin(a)}
        x2={50 + r2 * Math.cos(a)} y2={50 + r2 * Math.sin(a)} />
    );
  });
  return (
    <svg viewBox="0 0 100 100">
      <circle cx="50" cy="50" r="35" />
      {ticks}
      <path d="M72 28 L53 50 L72 72 L50 53 L28 72 L47 50 L28 28 L50 47 Z" />
      <path d="M50 6 L56 44 L94 50 L56 56 L50 94 L44 56 L6 50 L44 44 Z" />
      <path d="M50 6 L50 94 M6 50 L94 50" />
      <circle cx="50" cy="50" r="2.5" />
      <Spark x={86} y={14} />
    </svg>
  );
}

function Hourglass() {
  const trickle = Array.from({ length: 6 }, (_, i) => (
    <circle key={i} cx="30" cy={54 + i * 3.4} r="0.6" className="ink-dot" />
  ));
  return (
    <svg viewBox="0 0 60 100">
      <path d="M8 6 H52 M8 11 H52 M8 89 H52 M8 94 H52" />
      <path d="M12 11 V89 M48 11 V89" />
      <path d="M17 11 C17 34 28 42 28 50 C28 58 17 66 17 89" />
      <path d="M43 11 C43 34 32 42 32 50 C32 58 43 66 43 89" />
      {stipple([22, 30], [38, 30], [30, 44], 22, 7, 0.6)}
      {trickle}
      {stipple([19, 88], [41, 88], [30, 72], 46, 11, 0.6)}
      <Spark x={54} y={30} s={3.5} />
    </svg>
  );
}

function Pines() {
  const tree = (x, base, h, w) => {
    const top = base - h;
    const y1 = top + h * 0.3, y2 = top + h * 0.55, y3 = base - 7;
    return `M${x} ${top} L${x - w * 0.45} ${y1} L${x - w * 0.22} ${y1} L${x - w * 0.72} ${y2} L${x - w * 0.36} ${y2} L${x - w} ${y3} L${x + w} ${y3} L${x + w * 0.36} ${y2} L${x + w * 0.72} ${y2} L${x + w * 0.22} ${y1} L${x + w * 0.45} ${y1} Z M${x} ${y3} V${base}`;
  };
  return (
    <svg viewBox="0 0 100 100">
      <path d={tree(26, 86, 44, 15)} className="ink-fill" />
      <path d={tree(76, 86, 50, 16)} className="ink-fill" />
      <path d={tree(50, 86, 66, 22)} className="ink-fill" />
      <path d="M6 86 H94 M18 92 H44 M56 92 H82" />
      <Spark x={14} y={22} />
      <circle cx="88" cy="20" r="1" className="ink-dot" />
      <circle cx="24" cy="10" r="0.8" className="ink-dot" />
    </svg>
  );
}

function Book() {
  const lines = Array.from({ length: 5 }, (_, i) => {
    const y = 26 + i * 7;
    return (
      <path key={i}
        d={`M20 ${y} C30 ${y - 4} 42 ${y - 4} 53 ${y + 2} M100 ${y} C90 ${y - 4} 78 ${y - 4} 67 ${y + 2}`} />
    );
  });
  return (
    <svg viewBox="0 0 120 80">
      <path d="M60 16 C48 8 26 8 12 14 V66 C26 60 48 60 60 68 Z" />
      <path d="M60 16 C72 8 94 8 108 14 V66 C94 60 72 60 60 68 Z" />
      <path d="M12 66 V70 C26 64 48 64 60 72 C72 64 94 64 108 70 V66" />
      {lines}
      <Spark x={60} y={4} s={3.5} />
    </svg>
  );
}

function Moon() {
  return (
    <svg viewBox="0 0 100 100">
      <path d="M58 14 A36 36 0 1 0 86 70 A29 29 0 1 1 58 14 Z" />
      {stipple([30, 30], [22, 62], [44, 84], 26, 3, 0.6)}
      <path d={sparkle(78, 24, 6)} />
      <Spark x={88} y={46} s={3.5} />
      <circle cx="70" cy="40" r="1" className="ink-dot" />
      <circle cx="92" cy="12" r="0.8" className="ink-dot" />
    </svg>
  );
}

/* ---------- placements ---------- */

const PIECES = [
  { C: Compass, side: "left", top: "14%", size: 7.5, rot: -8 },
  { C: Hourglass, side: "right", top: "31%", size: 5, rot: 7 },
  { C: Pines, side: "left", top: "47%", size: 7.5, rot: 4 },
  { C: Book, side: "right", top: "64%", size: 8, rot: -6 },
  { C: Moon, side: "left", top: "80%", size: 6.5, rot: -4 },
];

// Decorative margin flash, shown only where there is room (wide screens).
export function FlashSheet() {
  return (
    <div className="flash" aria-hidden="true">
      {PIECES.map(({ C, side, top, size, rot }, i) => (
        <div key={i} className={`flash-piece ${side}`}
          style={{ top, width: `${size}rem`, transform: `rotate(${rot}deg)` }}>
          <C />
        </div>
      ))}
    </div>
  );
}

// The signature piece: mountains, sun and water inside a double circle.
export function Emblem() {
  const rays = Array.from({ length: 12 }, (_, i) => {
    const a = (i * Math.PI) / 6;
    return (
      <line key={i}
        x1={60 + 12.5 * Math.cos(a)} y1={33 + 12.5 * Math.sin(a)}
        x2={60 + 16.5 * Math.cos(a)} y2={33 + 16.5 * Math.sin(a)} />
    );
  });
  return (
    <svg className="emblem" viewBox="0 0 120 120" aria-hidden="true">
      <circle cx="60" cy="60" r="50" />
      <circle cx="60" cy="60" r="46" />
      <g className="sun">
        <circle cx="60" cy="33" r="9" />
        {rays}
      </g>
      <path d="M19.6 82 L40 58 L50 68 L66 48 L84 72 L91 65 L100.4 82 Z" className="ink-fill" />
      <path d="M40 58 L36 63 M66 48 L61 54 L64 56" />
      {stipple([40, 58], [50, 68], [46, 82], 30, 21)}
      {stipple([66, 48], [84, 72], [72, 82], 46, 5)}
      {stipple([91, 65], [100.4, 82], [90, 82], 12, 9)}
      <path d="M28 89 H44 M52 89 H70 M78 89 H92 M36 95 H52 M60 95 H84 M46 101 H74" />
    </svg>
  );
}
