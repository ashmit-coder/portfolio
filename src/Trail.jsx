// Decorative trail graphics: topo contours and an elevation profile.
import { PROFILE_POINTS } from "./trailPath";

const BLOB =
  "M0,-1 C0.55,-1.05 1.05,-0.6 0.98,0.02 C0.92,0.62 0.45,1.02 -0.05,0.97 C-0.6,0.92 -1.02,0.5 -0.97,-0.06 C-0.93,-0.6 -0.5,-0.96 0,-1 Z";

export function Contours() {
  const rings = Array.from({ length: 9 }, (_, i) => i + 1);
  return (
    <svg className="contours" viewBox="0 0 400 400" aria-hidden="true">
      {rings.map((i) => (
        <path
          key={i}
          d={BLOB}
          transform={`translate(${230 - i * 4} ${170 + i * 3}) rotate(${i * 9}) scale(${i * 21} ${i * 17})`}
          vectorEffect="non-scaling-stroke"
        />
      ))}
    </svg>
  );
}

const PROFILE = "M" + PROFILE_POINTS.map(([x, y]) => `${x} ${y}`).join(" L");

export function Elevation() {
  return (
    <svg className="elevation" viewBox="0 0 600 84" preserveAspectRatio="none" aria-hidden="true">
      <defs>
        <linearGradient id="elev-fill" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="var(--accent)" stopOpacity="0.16" />
          <stop offset="1" stopColor="var(--accent)" stopOpacity="0" />
        </linearGradient>
      </defs>
      <path className="elev-area" d={`${PROFILE} L600 84 L0 84 Z`} fill="url(#elev-fill)" />
      <path className="elev-line" d={PROFILE} pathLength="1" vectorEffect="non-scaling-stroke" />
    </svg>
  );
}
