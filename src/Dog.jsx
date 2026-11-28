import { useEffect, useRef } from "react";

/*
  A small vector dog with a life cycle:

    nap ──(first mouse move)──► chase ──(mouth reaches cursor)──► bite ──► carry
     ▲                                                                       │
     │                                     (any user input: move/click/key/scroll)
     │                                                                       ▼
    rest ◄──(arrives at a random spot)── leave ◄──────────── woof + drop cursor
     │
     └──(click the dog)──► chase

  Browsers can't move the real pointer, so while carrying, the real cursor
  is hidden and a drawn one rides in the dog's mouth.

  Poses are CSS classes on the root; JS only moves it and swaps classes.
*/

const W = 72; // rendered size (viewBox is 82 × 58)
const H = 51;
const MOUTH = { x: (75 / 82) * W, y: (29 / 58) * H }; // in the dog's box, facing right
const BONE = { w: 26, h: 15 }; // the carried bone's rendered size
const SPEED = 300; // px/s while chasing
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

export default function Dog() {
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

    let x = window.innerWidth - 70; // bottom-centre of the dog, viewport coords
    let y = window.innerHeight - 14;
    let face = -1;
    let mode = "nap";
    let modeT = performance.now();
    let cursor = null; // last known pointer position
    let pointerKind = "mouse";
    let waypoint = null;
    let pauseUntil = 0;
    let stuckMs = 0;
    let moved = 0; // pointer travel since the bite
    let rollingUntil = 0;
    let pose = "";
    let raf = 0;
    let prev = performance.now();
    let barkTimer = 0;
    let clickTimer = 0;

    const setMode = (m) => {
      mode = m;
      modeT = performance.now();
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

    const randomSpot = () => ({
      x: W / 2 + 24 + Math.random() * (window.innerWidth - W - 48),
      y: H + 70 + Math.random() * Math.max(0, window.innerHeight - H - 90),
    });

    const mouthAt = () => ({
      x: x - W / 2 + (face > 0 ? MOUTH.x : W - MOUTH.x),
      y: y - H + MOUTH.y,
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

    const place = () => {
      root.style.transform = `translate(${Math.round(x - W / 2)}px, ${Math.round(y - H)}px)`;
      svg.style.transform = `scaleX(${face})`;
      // bone centred in the mouth, tilted slightly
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

      if (now >= rollingUntil) {
        if (mode === "chase" && cursor) {
          if (Math.abs(cursor.x - x) > 14) face = cursor.x > x ? 1 : -1;
          const tx = cursor.x - face * (MOUTH.x - W / 2);
          const ty = cursor.y + (H - MOUTH.y);
          moving = !goTo(tx, ty, SPEED, dt, false);
        } else if (mode === "carry") {
          if (!waypoint) waypoint = randomSpot();
          if (goTo(waypoint.x, waypoint.y, CARRY_SPEED, dt)) {
            if (!pauseUntil) pauseUntil = now + 500; // stop and shake it
            if (now > pauseUntil) { waypoint = randomSpot(); pauseUntil = 0; }
          } else moving = true;
        } else if (mode === "leave") {
          if (goTo(waypoint.x, waypoint.y, SPEED, dt)) setMode("rest");
          else moving = true;
        } else if (mode === "bite" && now - modeT > 260) {
          waypoint = null;
          pauseUntil = 0;
          setMode("carry");
        }
      }

      x = Math.min(Math.max(x, W / 2 + 4), window.innerWidth - W / 2 - 4);
      y = Math.min(Math.max(y, H + 4), window.innerHeight - 6);

      // Chasing: bite when the mouth reaches the cursor (or we're pinned at an edge near it).
      if (mode === "chase" && cursor && pointerKind === "mouse") {
        const m = mouthAt();
        const gap = Math.hypot(m.x - cursor.x, m.y - cursor.y);
        stuckMs = moving && Math.hypot(x - px, y - py) < 0.3 ? stuckMs + dt * 1000 : 0;
        const ready = now - modeT > 1000; // a moment's head start after waking
        if (ready && (gap < 16 || (stuckMs > 250 && gap < 90))) {
          stuckMs = 0;
          moved = 0;
          setMode("bite");
        }
      }

      if (now < rollingUntil) setPose("belly-up");
      else if (moving) setPose("run");
      else if (mode === "carry") setPose("shake");
      else if (mode === "nap" || (mode === "rest" && now - modeT > SIT_BEFORE_NAP)) setPose("asleep");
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

    // User fought back: drop the cursor, woof, wander off and sit.
    const release = () => {
      if (mode !== "carry" && mode !== "bite") return;
      waypoint = randomSpot();
      setMode("leave");
      woof();
    };

    const rollOver = () => {
      const now = performance.now();
      if (now < rollingUntil || mode === "carry" || mode === "bite") return;
      rollingUntil = now + ROLL_MS;
      if (mode === "rest") modeT = now + ROLL_MS; // stay sitting a bit after
      if (reduce) {
        setPose("belly-up");
        setTimeout(() => setPose("asleep"), ROLL_MS);
        return;
      }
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

    // On the dog: one click = woof (and wake it if resting), double click = roll over.
    const onDogClick = (e) => {
      clearTimeout(clickTimer);
      if (e.detail >= 2) return rollOver();
      clickTimer = setTimeout(() => {
        if (mode === "leave") return; // that click already freed the cursor
        woof();
        if (!reduce && (mode === "rest" || mode === "nap")) setMode("chase");
      }, 240);
    };

    /* ----- input ----- */

    const onMove = (e) => {
      if (e.pointerType === "touch") return;
      pointerKind = "mouse";
      const next = { x: e.clientX, y: e.clientY };
      if (mode === "carry" && cursor && performance.now() - modeT > 400) {
        moved += Math.hypot(next.x - cursor.x, next.y - cursor.y);
        if (moved > 40) release();
      }
      cursor = next;
      if (mode === "nap") setMode("chase"); // first visit: wake on movement
    };

    const onDown = (e) => {
      if (mode === "carry" || mode === "bite") return release();
      if (e.pointerType === "touch" && !root.contains(e.target)) {
        pointerKind = "touch";
        cursor = { x: e.clientX, y: e.clientY };
        if (mode === "nap") setMode("chase");
      }
    };

    const onOtherInput = () => release();
    const onResize = () => place();

    root.addEventListener("click", onDogClick);
    window.addEventListener("resize", onResize);

    if (reduce) {
      // Stays napping in its corner; still woofs and rolls when clicked.
      setPose("asleep");
      place();
    } else {
      window.addEventListener("pointermove", onMove, { passive: true });
      window.addEventListener("pointerdown", onDown, { passive: true });
      window.addEventListener("keydown", onOtherInput);
      window.addEventListener("wheel", onOtherInput, { passive: true });
      raf = requestAnimationFrame(tick);
    }

    return () => {
      cancelAnimationFrame(raf);
      clearTimeout(barkTimer);
      clearTimeout(clickTimer);
      html.classList.remove("dog-has-cursor");
      root.removeEventListener("click", onDogClick);
      window.removeEventListener("resize", onResize);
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
