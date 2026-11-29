import { useEffect, useRef, useSyncExternalStore } from "react";
import { PROFILE_POINTS, PROFILE_VIEW } from "./trailPath";

/*
  A small vector dog with a life cycle (desktop only):

    nap (on the trail) ──(first mouse move)──► chase ──(mouth reaches cursor)──► bite ──► carry
      ▲                                                                                      │
      │                                         (any input: move / click / key / scroll)     │
      │                                                                                      ▼
    rest ◄──(arrives at a spot off the text)── leave ◄─────────────── woof + drop the bone
      │
      └──(click the dog)──► chase

  Resting spots are only ever the empty side margins or the intro's trail
  line, so it never sits on top of text. Double-click: roll over.

  Browsers can't move the real pointer, so while carrying, the real cursor
  is hidden and a drawn bone rides in the dog's mouth.

  Poses are CSS classes on the root; JS only moves it and swaps classes.
*/

const W = 72; // drawn size (viewBox is 82 × 58)
const H = 51;
const S = 0.85; // rendered scale
const MOUTH = { x: (75 / 82) * W, y: (29 / 58) * H }; // in the dog's box, facing right
const FOOT = (4 / 58) * H * S; // gap under the paws inside the drawing
const BONE = { w: 26, h: 15 }; // the carried bone's drawn size
const SPEED = 300; // px/s chasing / heading to a spot
const CARRY_SPEED = 230;
const ROLL_MS = 1500;
const SIT_BEFORE_NAP = 2500;

function DogSvg() {
  return (
    <svg className="dog-svg" viewBox="0 0 82 58" width={W} height={H}>
      <g className="dog-pose">
        {/* far legs (slightly darker, behind the body) */}
        <rect className="leg leg-fb fur-dark" x="24" y="37" width="7" height="17" rx="3.5" />
        <rect className="leg leg-ff fur-dark" x="51" y="37" width="7" height="17" rx="3.5" />

        <path className="tail fur" d="M17 31 C8 28 6 17 13 13 C14 20 17 25 22 29 Z" />

        <g className="torso">
          <rect className="fur" x="14" y="27" width="44" height="18" rx="9" />
          <ellipse className="cream no-stroke" cx="36" cy="41" rx="15" ry="3.2" />
        </g>

        {/* near legs */}
        <rect className="leg leg-nb fur" x="20" y="37" width="7" height="17" rx="3.5" />
        <rect className="leg leg-nf fur" x="47" y="37" width="7" height="17" rx="3.5" />

        <g className="head">
          <path className="collar" d="M48.5 27 Q52.5 33 51.5 40" />
          <circle className="tag" cx="52" cy="41.5" r="1.9" />
          <path className="ear ear-back fur-dark" d="M52 17 L54 4 L60 14 Z" />
          <ellipse className="fur" cx="60" cy="23" rx="11" ry="10" />
          <path className="ear ear-front fur" d="M58 14 L64 3 L67 15 Z" />
          <path className="ear-inner no-stroke" d="M60.5 13 L63.6 6.5 L65.2 13.6 Z" />
          <ellipse className="cream" cx="69" cy="27" rx="7.5" ry="5" />
          <path className="tongue" d="M70.5 31 q0.5 5 3 4.5 q1.5 -1 0.5 -4.5 z" />
          <path className="mouth" d="M69 31 Q72 32.5 75 30" />
          <ellipse className="ink no-stroke" cx="76" cy="25.5" rx="2.4" ry="2" />
          <g className="eye-open">
            <circle className="ink no-stroke" cx="63" cy="20" r="1.9" />
            <circle className="shine no-stroke" cx="63.6" cy="19.4" r="0.6" />
          </g>
          <path className="eye-shut" d="M61 20.5 Q63 22.2 65 20.5" />
        </g>
      </g>
    </svg>
  );
}

// The stolen cursor: the same bone as the page cursor, held sideways.
// Drawn twice (dark, then cream on top) so the overlapping shapes share one clean outline.
const BONE_PARTS = (r) => (
  <>
    <rect x="-10" y={-r * 0.86} width="20" height={r * 1.72} />
    <circle cx="-10.5" cy="-3.6" r={r} />
    <circle cx="-10.5" cy="3.6" r={r} />
    <circle cx="10.5" cy="-3.6" r={r} />
    <circle cx="10.5" cy="3.6" r={r} />
  </>
);

function FakeCursor({ innerRef }) {
  return (
    <svg ref={innerRef} className="dog-cursor" viewBox="-16 -9 32 18" width={BONE.w} height={BONE.h}>
      <g className="bone-edge">{BONE_PARTS(4.6)}</g>
      <g className="bone-fill">{BONE_PARTS(3.1)}</g>
    </svg>
  );
}


// Where the trail is on screen at trail position u (0..PROFILE_VIEW.w).
function trailAt(u) {
  const el = document.querySelector(".elevation");
  if (!el) return null;
  const r = el.getBoundingClientRect();
  const pts = PROFILE_POINTS;
  let i = pts.findIndex((p) => p[0] >= u);
  if (i <= 0) i = 1;
  const [x0, y0] = pts[i - 1];
  const [x1, y1] = pts[i];
  const t = (u - x0) / (x1 - x0);
  const sx = r.width / PROFILE_VIEW.w;
  const sy = r.height / PROFILE_VIEW.h;
  const slope = (Math.atan2((y1 - y0) * sy, (x1 - x0) * sx) * 180) / Math.PI;
  return {
    x: r.left + u * sx,
    y: r.top + (y0 + t * (y1 - y0)) * sy,
    slope: Math.max(-18, Math.min(18, slope * 0.8)),
    pxPerUnit: sx,
  };
}

// Desktop only: no dog on touch screens or narrow windows.
const DESKTOP = "(hover: hover) and (pointer: fine) and (min-width: 700px)";
const subscribe = (cb) => {
  const mq = window.matchMedia(DESKTOP);
  mq.addEventListener("change", cb);
  return () => mq.removeEventListener("change", cb);
};
const isDesktop = () => window.matchMedia(DESKTOP).matches;

export default function Dog() {
  const desktop = useSyncExternalStore(subscribe, isDesktop, () => false);
  return desktop ? <RoamingDog /> : null;
}

function RoamingDog() {
  const rootRef = useRef(null);
  const rollRef = useRef(null);
  const svgRef = useRef(null);
  const barkRef = useRef(null);
  const cursorRef = useRef(null);

  useEffect(() => {
    const root = rootRef.current;
    const roller = rollRef.current;
    const svg = svgRef.current.firstElementChild;
    const bark = barkRef.current;
    const fake = cursorRef.current;
    const html = document.documentElement;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const rand = (a, b) => a + Math.random() * (b - a);
    const dogW = W * S;

    let mode = "nap";
    let spot = { u: rand(60, PROFILE_VIEW.w - 60) }; // where it rests: { u } on the trail, or { x, y }
    let restT = 0;
    let x = 0; // bottom-centre of the dog, viewport coords
    let y = 0;
    let tilt = 0;
    let face = Math.random() < 0.5 ? 1 : -1;
    let cursor = null;
    let waypoint = null;
    let pauseUntil = 0;
    let stuckMs = 0;
    let moved = 0;
    let rollingUntil = 0;
    let pose = "";
    let raf = 0;
    let prev = performance.now();
    let barkTimer = 0;
    let clickTimer = 0;
    let biteT = 0; // when it grabbed the cursor
    let chaseT = 0; // when the chase began

    const setMode = (m) => {
      mode = m;
      const holding = m === "bite" || m === "carry";
      root.classList.toggle("carrying", holding);
      html.classList.toggle("dog-has-cursor", holding);
    };

    const setPose = (p) => {
      if (p === pose) return;
      if (pose) root.classList.remove(pose);
      root.classList.add(p);
      pose = p;
    };

    // Anywhere on screen, for running around with the bone (it's moving, not resting).
    const randomSpot = () => ({
      x: rand(dogW / 2 + 24, html.clientWidth - dogW / 2 - 24),
      y: rand(H + 70, Math.max(H + 71, window.innerHeight - 20)),
    });

    // A place to rest that never covers text: an empty side margin, or the trail.
    const restSpot = () => {
      const page = document.querySelector(".page");
      const r = page.getBoundingClientRect();
      const pad = parseFloat(getComputedStyle(page).paddingLeft) || 0;
      const leftRoom = r.left + pad; // margin left of the text column
      const rightRoom = html.clientWidth - (r.right - pad);
      const need = dogW + 40;
      const sides = [];
      if (leftRoom >= need) sides.push("left");
      if (rightRoom >= need) sides.push("right");
      const e = document.querySelector(".elevation").getBoundingClientRect();
      const trailOnScreen = e.bottom > 0 && e.top < window.innerHeight;
      if (sides.length && (!trailOnScreen || Math.random() < 0.7)) {
        const side = sides[Math.floor(Math.random() * sides.length)];
        const sx = side === "left"
          ? rand(dogW / 2 + 16, leftRoom - dogW / 2 - 20)
          : rand(r.right - pad + dogW / 2 + 20, html.clientWidth - dogW / 2 - 16);
        return { x: sx, y: rand(H * S + 90, window.innerHeight - 14) };
      }
      return { u: rand(40, PROFILE_VIEW.w - 40) };
    };

    // Screen position of a spot (trail spots move with the page as you scroll).
    const spotPos = (sp) => {
      if (sp.u == null) return { x: sp.x, y: sp.y, tilt: 0 };
      const p = trailAt(sp.u);
      return p && { x: p.x, y: p.y + FOOT, tilt: p.slope };
    };

    const mouthOffset = () => ({
      x: face * (MOUTH.x - W / 2) * S,
      y: -(H - MOUTH.y) * S,
    });

    // Step toward (tx, ty); returns true once there.
    const goTo = (tx, ty, speed, dt, turn = true) => {
      const dx = tx - x;
      const dy = ty - y;
      const dist = Math.hypot(dx, dy);
      if (dist < 2) return true;
      if (turn && Math.abs(dx) > 4) face = dx > 0 ? 1 : -1;
      const step = Math.min(speed * dt, dist);
      x += (dx / dist) * step;
      y += (dy / dist) * step;
      return false;
    };

    const clampToScreen = () => {
      x = Math.min(Math.max(x, dogW / 2 + 4), html.clientWidth - dogW / 2 - 4);
      y = Math.min(Math.max(y, H * S + 4), window.innerHeight - 6);
    };

    const place = () => {
      root.style.transform =
        `translate(${Math.round(x - W / 2)}px, ${Math.round(y - H)}px) rotate(${tilt.toFixed(1)}deg) scale(${S})`;
      svg.style.transform = `scaleX(${face})`;
      fake.style.left = `${(face > 0 ? MOUTH.x - 2 : W - MOUTH.x + 2) - BONE.w / 2}px`;
      fake.style.top = `${MOUTH.y - BONE.h / 2 + 1}px`;
      fake.style.transform = `rotate(${face > 0 ? 12 : -12}deg)`;
    };

    const tick = (now) => {
      const dt = Math.min(now - prev, 50) / 1000;
      prev = now;
      const px = x;
      const py = y;
      let moving = false;

      if (mode === "nap" || mode === "rest") {
        const p = spotPos(spot);
        if (p) { x = p.x; y = p.y; tilt = p.tilt; }
      } else if (mode === "leave") {
        tilt = 0;
        const p = spotPos(spot);
        if (!p || goTo(p.x, p.y, SPEED, dt)) { setMode("rest"); restT = now; }
        else moving = true;
      } else {
        tilt = 0;
        if (now >= rollingUntil) {
          if (mode === "chase" && cursor) {
            if (Math.abs(cursor.x - x) > 14) face = cursor.x > x ? 1 : -1;
            const m = mouthOffset();
            moving = !goTo(cursor.x - m.x, cursor.y - m.y, SPEED, dt, false);
          } else if (mode === "carry") {
            if (!waypoint) waypoint = randomSpot();
            if (goTo(waypoint.x, waypoint.y, CARRY_SPEED, dt)) {
              if (!pauseUntil) pauseUntil = now + 500; // stop and shake it
              if (now > pauseUntil) { waypoint = randomSpot(); pauseUntil = 0; }
            } else moving = true;
          } else if (mode === "bite" && now - biteT > 260) {
            waypoint = null;
            pauseUntil = 0;
            setMode("carry");
          }
        }
        clampToScreen();

        // Chasing: bite when the mouth reaches the cursor (or we're pinned at an edge near it).
        if (mode === "chase" && cursor && now - chaseT > 1000) {
          const m = mouthOffset();
          const gap = Math.hypot(x + m.x - cursor.x, y + m.y - cursor.y);
          stuckMs = moving && Math.hypot(x - px, y - py) < 0.3 ? stuckMs + dt * 1000 : 0;
          if (gap < 14 || (stuckMs > 250 && gap < 90)) {
            stuckMs = 0;
            moved = 0;
            biteT = now;
            setMode("bite");
          }
        }
      }

      if (now < rollingUntil) setPose("belly-up");
      else if (moving) setPose("run");
      else if (mode === "carry") setPose("shake");
      else if (mode === "nap" || (mode === "rest" && now - restT > SIT_BEFORE_NAP)) setPose("asleep");
      else setPose("idle");

      place();
      raf = requestAnimationFrame(tick);
    };

    /* ----- reactions ----- */

    const woof = () => {
      bark.classList.add("show");
      clearTimeout(barkTimer);
      barkTimer = setTimeout(() => bark.classList.remove("show"), 900);
      if (!reduce) {
        roller.animate(
          [
            { transform: "translateY(0)" },
            { transform: "translateY(-14px)", offset: 0.4 },
            { transform: "translateY(0)" },
          ],
          { duration: 360, easing: "ease-out" },
        );
      }
    };

    const startChase = () => {
      chaseT = performance.now();
      setMode("chase");
    };

    // User fought back: drop the bone, woof, go rest somewhere off the text.
    const release = () => {
      if (mode !== "carry" && mode !== "bite") return;
      spot = restSpot();
      setMode("leave");
      woof();
    };

    const rollOver = () => {
      const now = performance.now();
      if (now < rollingUntil || mode === "carry" || mode === "bite") return;
      rollingUntil = now + ROLL_MS;
      if (mode === "rest") restT = now + ROLL_MS; // sit up for a bit afterwards
      if (reduce) return;
      roller.animate(
        [
          { transform: "translateY(0) rotate(0deg)" },
          { transform: "translateY(-12px) rotate(90deg)", offset: 0.15 },
          { transform: "translateY(-6px) rotate(180deg)", offset: 0.3 },
          { transform: "translateY(-6px) rotate(180deg)", offset: 0.72 },
          { transform: "translateY(-12px) rotate(270deg)", offset: 0.86 },
          { transform: "translateY(0) rotate(360deg)" },
        ],
        { duration: ROLL_MS, easing: "ease-in-out" },
      );
    };

    // On the dog: click = woof (and play again if resting); double click = roll over.
    const onDogClick = (e) => {
      clearTimeout(clickTimer);
      if (e.detail >= 2) return rollOver();
      clickTimer = setTimeout(() => {
        if (mode === "leave") return; // that click already freed the cursor
        woof();
        if (!reduce && (mode === "rest" || mode === "nap")) {
          cursor = { x: e.clientX, y: e.clientY };
          startChase();
        }
      }, 240);
    };

    /* ----- input ----- */

    const onMove = (e) => {
      if (e.pointerType === "touch") return;
      const next = { x: e.clientX, y: e.clientY };
      if (mode === "carry" && cursor && performance.now() - biteT > 650) {
        moved += Math.hypot(next.x - cursor.x, next.y - cursor.y);
        if (moved > 40) release();
      }
      cursor = next;
      if (mode === "nap" && !reduce) startChase(); // first visit: wake on movement
    };

    const onDown = () => {
      if (mode === "carry" || mode === "bite") release();
    };
    const onOtherInput = () => release();

    root.addEventListener("click", onDogClick);
    window.addEventListener("pointermove", onMove, { passive: true });
    window.addEventListener("pointerdown", onDown, { passive: true });
    window.addEventListener("keydown", onOtherInput);
    window.addEventListener("wheel", onOtherInput, { passive: true });
    raf = requestAnimationFrame(tick);

    return () => {
      cancelAnimationFrame(raf);
      clearTimeout(barkTimer);
      clearTimeout(clickTimer);
      html.classList.remove("dog-has-cursor");
      root.removeEventListener("click", onDogClick);
      window.removeEventListener("pointermove", onMove);
      window.removeEventListener("pointerdown", onDown);
      window.removeEventListener("keydown", onOtherInput);
      window.removeEventListener("wheel", onOtherInput);
    };
  }, []);

  return (
    <div className="dog" ref={rootRef} aria-hidden="true" title="click: woof · double-click: roll over">
      <FakeCursor innerRef={cursorRef} />
      <div className="dog-roll" ref={rollRef}>
        <div ref={svgRef}>
          <DogSvg />
        </div>
        <span className="dog-bark" ref={barkRef}>woof!</span>
        <span className="dog-z">z<span>z</span><span>z</span></span>
      </div>
    </div>
  );
}
