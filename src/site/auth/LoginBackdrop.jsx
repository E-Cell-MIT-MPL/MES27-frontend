import { useMemo } from 'react';

/*
 * The login page's background: NIRMAN under construction.
 * - an aqueduct drawn as a blueprint in faint gold, its lines drawing themselves in;
 *   the top tier is still being built (dashed bays, a stone being set, a compass at work)
 * - mosaic tesserae that settle into place and fade, as if being laid
 * - the opening film's resting star, breathing behind the card
 * All decorative: aria-hidden, no pointer events, and still under prefers-reduced-motion.
 */

const W = 1440;
const GROUND = 410;

/* small seeded random, so the stones fall in the same places on every render */
function rng(seed) {
  let s = seed >>> 0;
  return () => { s = (s + 0x6d2b79f5) >>> 0; let t = s; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
}

/* one arched bay: up a pier, over the arch, down the next pier */
const bay = (x, w, pier, base, spring) => {
  const r = (w - pier * 2) / 2;
  const a = x + pier;
  const b = x + w - pier;
  return `M${a} ${base}V${spring}A${r} ${r} 0 0 1 ${b} ${spring}V${base}`;
};

function useAqueduct() {
  return useMemo(() => {
    const lower = [];
    const upper = [];
    const pending = [];
    // lower tier: eight great arches
    const LB = W / 8;
    for (let i = 0; i < 8; i += 1) lower.push(bay(i * LB, LB, 16, GROUND, 262));
    // upper tier: sixteen small arches; the last five are still only marked out
    const UB = W / 16;
    for (let i = 0; i < 16; i += 1) (i < 11 ? upper : pending).push(bay(i * UB, UB, 9, 150, 92));
    return { lower, upper, pending, LB, UB };
  }, []);
}

function useTesserae(count = 34) {
  return useMemo(() => {
    const r = rng(2027);
    const colours = ['#D6C28E', '#D6C28E', '#E2D2A6', '#963232', '#B5B496'];
    return Array.from({ length: count }, (_, i) => {
      const dur = 10 + r() * 9;
      return {
        id: i,
        left: `${(r() * 100).toFixed(2)}%`,
        top: `${(4 + r() * 58).toFixed(2)}%`,
        size: Math.round(5 + r() * 7),
        colour: colours[Math.floor(r() * colours.length)],
        rot: `${Math.round(r() * 40 - 20)}deg`,
        o: (0.22 + r() * 0.3).toFixed(2),
        dur: `${dur.toFixed(1)}s`,
        delay: `${(-r() * dur).toFixed(1)}s`,
      };
    });
  }, [count]);
}

export default function LoginBackdrop() {
  const { lower, upper, pending, LB, UB } = useAqueduct();
  const stones = useTesserae();
  const firstPending = 11 * UB;

  return (
    <div className="auth-backdrop" aria-hidden="true">
      <div className="auth-star"><i /></div>

      <div className="auth-tesserae">
        {stones.map((s) => (
          <span
            key={s.id}
            style={{ left: s.left, top: s.top, width: s.size, height: s.size, background: s.colour,
              '--rot': s.rot, '--o': s.o, '--dur': s.dur, '--delay': s.delay }}
          />
        ))}
      </div>

      <svg className="auth-aqueduct" viewBox={`0 0 ${W} 430`} preserveAspectRatio="xMidYMax slice">
        {/* survey lines first, as a builder would mark them */}
        <g className="aq-survey">
          <line x1="0" y1={GROUND} x2={W} y2={GROUND} pathLength="1" />
          <line x1="0" y1="20" x2={W} y2="20" pathLength="1" />
        </g>

        <g className="aq-line">
          {lower.map((d, i) => <path key={`l${i}`} d={d} pathLength="1" style={{ '--i': i }} />)}
          {/* the deck between the tiers, and the channel along the top */}
          <path d={`M0 176H${W}M0 150H${W}`} pathLength="1" style={{ '--i': 8 }} />
          {upper.map((d, i) => <path key={`u${i}`} d={d} pathLength="1" style={{ '--i': 9 + i * 0.5 }} />)}
          <path d={`M0 52H${firstPending}M0 34H${firstPending}`} pathLength="1" style={{ '--i': 15 }} />
          {/* voussoir joints over each great arch */}
          {lower.map((_, i) => {
            const cx = i * LB + LB / 2;
            const r = LB / 2 - 16;
            return (
              <g key={`v${i}`} className="aq-joints" style={{ '--i': i }}>
                {[-60, -30, 0, 30, 60].map((a) => {
                  const t = ((a - 90) * Math.PI) / 180;
                  return <line key={a} x1={cx + Math.cos(t) * r} y1={262 + Math.sin(t) * r} x2={cx + Math.cos(t) * (r + 18)} y2={262 + Math.sin(t) * (r + 18)} />;
                })}
              </g>
            );
          })}
        </g>

        {/* the unfinished bays, only marked out */}
        <g className="aq-pending">
          {pending.map((d, i) => <path key={`p${i}`} d={d} />)}
          <path d={`M${firstPending} 52H${W}M${firstPending} 34H${W}`} />
        </g>

        {/* a compass setting out the next arch */}
        <g className="aq-compass" style={{ transformOrigin: `${firstPending + UB * 1.5}px 92px` }}>
          <circle cx={firstPending + UB * 1.5} cy="92" r={UB / 2 - 9} />
        </g>

        {/* the next stone, being lowered into the first unfinished bay */}
        <g className="aq-stone-rig">
          <line x1={firstPending + UB / 2} y1="-40" x2={firstPending + UB / 2} y2="26" />
          <rect className="aq-stone" x={firstPending + UB / 2 - 14} y="26" width="28" height="12" rx="1" />
        </g>
      </svg>

      <div className="auth-grain" />
    </div>
  );
}
