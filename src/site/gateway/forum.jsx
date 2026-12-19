/*
 * The forum walk from mes-roman2 (src/concept/Hero.jsx), trimmed into a self-playing gateway.
 * A short Roman colonnade, the Curia, guards with crossed spears, bronze doors.
 * One small Indian touch: a lotus in the pediment.
 *
 * Real one-point perspective: every element has a world position (x, y, z), the camera sits at
 * depth c, and screen size is F / (z - c). Progress p (0..1) sets c, the spears, the bar and
 * the door angle. `bob` lifts the eye a little for a walking rhythm.
 */
const STREET = 4.2;
const COL_H = 6.2;
const COL_R = 0.42;
const EYE = 1.6;
const SPACING = 2.6;
const FIRST = 3;
const COUNT = 7; // a short colonnade: you can count the columns as they pass
const CURIA_Z = FIRST + SPACING * COUNT + 4; // the wall with the doors
const PORCH_Z = CURIA_Z - 1.4; // the porch columns
const STAIR_Z = PORCH_Z - 1.6; // foot of the steps
const PODIUM = 1.2; // height of the podium the building stands on
const DOOR_W = 1.35; // each leaf
const DOOR_H = 5.0;
const END_WALK = CURIA_Z - 6.2; // where you stop in front of the steps
const INSIDE = CURIA_Z - 0.32; // through the doorway

const P_WALK = 0.58; // arrive at the foot of the steps
const P_CLIMB = 0.66; // at the top, face to face with the guards
const P_SPEARS = 0.7; // spears snap upright
const P_STEP = 0.73; // guards step aside
const P_BAR = 0.76; // the bar is lifted off the doors
const P_OPEN = 0.85; // doors fully open, light pouring out
const P_ENTER = 0.9; // through the doorway, into the light
const NEAR_DOOR = CURIA_Z - 2.6; // where you stand while the guards decide
const SPEAR_CROSS = 48; // degrees from upright when barring the door

/* Guards: along the colonnade, and two at the doors. */
const GUARDS = [
  // one in every gap between the columns, on both sides, a step in front of the column line
  ...Array.from({ length: (COUNT - 1) * 2 }, (_, i) => {
    const side = i % 2 ? 1 : -1;
    const gap = Math.floor(i / 2);
    return { z: FIRST + SPACING * (gap + 0.5), x: side * (STREET - 0.6), y: 0, mirror: side === 1, minor: gap % 2 === 1 };
  }),
  { z: CURIA_Z - 0.55, x: -1.6, y: PODIUM, mirror: false, door: true },
  { z: CURIA_Z - 0.55, x: 1.6, y: PODIUM, mirror: true, door: true },
];

const ease = (k) => (k < 0.5 ? 2 * k * k : 1 - (-2 * k + 2) ** 2 / 2);
const clamp = (v) => (v < 0 ? 0 : v > 1 ? 1 : v);

/* Column drawn once in local units (origin at the foot; up is negative y). */
const COLUMN_PATH = [
  `M${-COL_R * 1.3} 0H${COL_R * 1.3}V-0.22H${-COL_R * 1.3}Z`,
  `M${-COL_R} -0.22L${-COL_R * 0.88} ${-COL_H + 0.5}H${COL_R * 0.88}L${COL_R} -0.22Z`,
  `M${-COL_R * 1.15} ${-COL_H + 0.5}H${COL_R * 1.15}L${COL_R * 1.4} ${-COL_H + 0.18}H${-COL_R * 1.4}Z`,
  `M${-COL_R * 1.5} ${-COL_H + 0.18}H${COL_R * 1.5}V${-COL_H}H${-COL_R * 1.5}Z`,
].join('');
const COLUMN_LEAVES = `M${-COL_R * 1.1} ${-COL_H + 0.5}Q${-COL_R * 0.9} ${-COL_H + 0.3} ${-COL_R * 1.25} ${-COL_H + 0.22}M${COL_R * 1.1} ${-COL_H + 0.5}Q${COL_R * 0.9} ${-COL_H + 0.3} ${COL_R * 1.25} ${-COL_H + 0.22}M0 ${-COL_H + 0.5}V${-COL_H + 0.25}`;
const FLUTES = [-0.5, -0.17, 0.17, 0.5].map((q) => `M${q * COL_R} -0.3L${q * COL_R * 0.88} ${-COL_H + 0.55}`).join('');
const SHADE = `M${COL_R * 0.25} -0.22L${COL_R * 0.22} ${-COL_H + 0.5}H${COL_R * 0.88}L${COL_R} -0.22Z`;
/* torus mouldings at the base */
const COLUMN_BASE = `M${-COL_R * 1.18} -0.22Q${-COL_R * 1.32} -0.3 ${-COL_R * 1.12} -0.38H${COL_R * 1.12}Q${COL_R * 1.32} -0.3 ${COL_R * 1.18} -0.22Z`
  + `M${-COL_R * 1.04} -0.38Q${-COL_R * 1.14} -0.43 ${-COL_R * 1.0} -0.48H${COL_R * 1.0}Q${COL_R * 1.14} -0.43 ${COL_R * 1.04} -0.38Z`;
/* a bronze ring at the neck of the shaft, just under the capital */
const COLUMN_RING = `M${-COL_R * 0.95} ${-COL_H + 0.64}H${COL_R * 0.95}V${-COL_H + 0.52}H${-COL_R * 0.95}Z`;
const PORCH = [-4.3, -2.25, 2.25, 4.3];

function Column({ z, x, side, y = 0, porch }) {
  return (
    <g className={`f-col${porch ? ' f-porch' : ''}`} data-z={z} data-x={x} data-side={side} data-y={y}>
      <path className="f-col-body" d={COLUMN_PATH} />
      <path className="f-col-shade" d={SHADE} />
      <path className="f-col-flutes" d={FLUTES + COLUMN_LEAVES} />
      <path className="f-col-body" d={COLUMN_BASE} />
      <path className="f-col-ring" d={COLUMN_RING} />
    </g>
  );
}

/*
 * A praetorian guard, engraved, drawn frontally in local units (feet at the origin, up is -y):
 * Attic helmet with a sweeping transverse crest, muscled cuirass with a sash, leather pteruges,
 * greaves, a cloak to the ankles, an oval shield with laurel, wings and thunderbolt, and a long
 * hasta. Door guards are drawn larger. Mirrored on the other side so spears face the street.
 */
/* scutum geometry, centred on (-0.31, -0.8): sides bowed outward, as seen face-on */
const SC = -0.31;
const SCUTUM = 'M-0.56 -1.34Q-0.31 -1.4 -0.06 -1.34Q-0.03 -0.8 -0.06 -0.26Q-0.31 -0.2 -0.56 -0.26Q-0.59 -0.8 -0.56 -1.34Z';
const SCUTUM_RIM = 'M-0.535 -1.31Q-0.31 -1.36 -0.085 -1.31Q-0.06 -0.8 -0.085 -0.29Q-0.31 -0.24 -0.535 -0.29Q-0.56 -0.8 -0.535 -1.31Z';
const mirrorX = (pts) => pts.map(([x, y]) => [2 * SC - x, y]);
const mirrorY = (pts) => pts.map(([x, y]) => [x, -1.6 - y]);
const pl = (pts) => `M${pts.map(([x, y]) => `${x.toFixed(3)} ${y.toFixed(3)}`).join('L')}`;
const BOLT = [[-0.36, -0.88], [-0.4, -0.99], [-0.37, -1.0], [-0.43, -1.12], [-0.4, -1.13], [-0.47, -1.24]];
const SCUTUM_BOLTS = [BOLT, mirrorX(BOLT), mirrorY(BOLT), mirrorY(mirrorX(BOLT))].map(pl).join('')
  + `M${SC} -1.3V-0.9M${SC} -0.7V-0.3`;
const WING = 'M-0.39 -0.79Q-0.45 -0.9 -0.52 -0.88Q-0.47 -0.85 -0.51 -0.82Q-0.46 -0.8 -0.5 -0.77Q-0.45 -0.75 -0.47 -0.72Q-0.42 -0.73 -0.39 -0.77Z';
const SCUTUM_WINGS = `${WING}${WING.replace(/(-?0\.\d+) (-?0\.\d+)/g, (m, x, y) => `${(2 * SC - Number(x)).toFixed(3)} ${y}`)}`;
const HAND = [0.38, -1.08];
const SPEAR_LEN = [1.06, -1.5];
const PTERUGES = Array.from({ length: 8 }, (_, i) => -0.2 + i * 0.057);
/*
 * A legionary in profile, facing +x (mirrored for the other side of the street), so as you walk
 * the colonnade you see them side-on, guarding the way across it. Galea with a fore-and-aft
 * striped crest, lorica segmentata, red tunic, greaves, the scutum held edge-on on the far arm,
 * and the pilum upright in the near hand.
 */
const SIDE_HAND = [0.21, -1.09];
function SideGuard({ g }) {
  return (
    <g className="f-guard f-guard-side" data-z={g.z} data-x={g.x} data-y={g.y} data-mirror={g.mirror ? 1 : 0} data-minor={g.minor ? 1 : 0} data-k="1.06">
      {/* cloak hanging down the back */}
      <path className="g-cloak" d="M-0.05 -1.47Q-0.21 -1.32 -0.23 -0.9Q-0.25 -0.42 -0.21 -0.06L-0.07 -0.08Q-0.11 -0.6 -0.05 -1.02Z" />
      <path className="g-fold" d="M-0.15 -1.15Q-0.18 -0.6 -0.16 -0.1" />
      {/* legs: far then near, greaves, sandals */}
      <path className="g-skin g-far" d="M-0.06 -0.72L-0.065 -0.07H-0.005L0.01 -0.72Z" />
      <path className="g-metal g-far" d="M-0.065 -0.47Q-0.03 -0.5 0.005 -0.47L0 -0.12H-0.06Z" />
      <path className="g-sandal" d="M-0.075 -0.07H0.045L0.05 0H-0.075Z" />
      <path className="g-skin" d="M0.0 -0.72L0.015 -0.07H0.075L0.09 -0.72Z" />
      <path className="g-metal" d="M0.008 -0.47Q0.05 -0.51 0.088 -0.47L0.078 -0.12H0.016Z" />
      <path className="g-band" d="M0.048 -0.48V-0.13" />
      <path className="g-sandal" d="M0.005 -0.07H0.12Q0.15 -0.04 0.145 0H0.005Z" />
      {/* tunic, pteruges, belt and the studded apron */}
      <path className="g-tunic" d="M-0.13 -1.0L-0.16 -0.7Q0 -0.67 0.15 -0.71L0.12 -1.0Z" />
      {[-0.12, -0.075, -0.03, 0.015, 0.06].map((x) => <path key={x} className="g-pteryx" d={`M${x} -0.97H${x + 0.04}V-0.79Q${x + 0.02} -0.77 ${x} -0.79Z`} />)}
      <path className="g-metal" d="M-0.135 -1.01H0.135V-0.955H-0.135Z" />
      <path className="g-strip" d="M0.085 -0.955H0.1V-0.73H0.085ZM0.11 -0.955H0.125V-0.75H0.11Z" />
      {/* lorica segmentata: torso, girth hoops, shoulder plates */}
      <path className="g-metal" d="M-0.13 -1.47Q0.03 -1.53 0.15 -1.44Q0.19 -1.22 0.13 -0.99H-0.13Q-0.16 -1.22 -0.13 -1.47Z" />
      <path className="g-band" d="M-0.145 -1.06Q0 -1.04 0.145 -1.07M-0.15 -1.13Q0 -1.11 0.155 -1.14M-0.15 -1.2Q0 -1.18 0.16 -1.21M-0.145 -1.27Q0 -1.25 0.16 -1.28" />
      <path className="g-metal" d="M-0.12 -1.47Q0 -1.54 0.11 -1.47L0.13 -1.39Q0 -1.44 -0.13 -1.38Z" />
      <path className="g-metal" d="M-0.13 -1.38Q0 -1.44 0.13 -1.39L0.14 -1.32Q0 -1.37 -0.14 -1.31Z" />
      <path className="g-sash" d="M-0.06 -1.51Q0.02 -1.48 0.09 -1.51L0.08 -1.46Q0 -1.43 -0.06 -1.46Z" />
      {/* he stands a quarter-turn toward you, so the scutum on his far arm shows its face, foreshortened */}
      <g transform="translate(0.17 0) scale(0.52 1) translate(0.31 0)">
        <path className="g-shield" d={SCUTUM} />
        <path className="g-shield-rim" d={SCUTUM_RIM} />
        <path className="g-emblem" d={SCUTUM_BOLTS} />
        <path className="g-wing" d={SCUTUM_WINGS} />
        <ellipse className="g-boss" cx="-0.31" cy="-0.8" rx="0.085" ry="0.085" />
      </g>
      {/* the pilum, upright: ash shaft, a bronze weight, a long iron shank and a small hard point */}
      <path className="g-shaft" d="M0.2 -0.02V-2.0H0.22V-0.02Z" />
      <path className="g-metal" d="M0.195 -2.0H0.225L0.218 -2.07H0.202Z" />
      <path className="g-iron" d="M0.206 -2.07H0.214V-2.5H0.206Z" />
      <path className="g-iron" d="M0.21 -2.64L0.222 -2.53L0.21 -2.5L0.198 -2.53Z" />
      <path className="g-tunic" d="M-0.04 -1.43L0.06 -1.44L0.07 -1.33L-0.03 -1.32Z" />
      <path className="g-skin" d="M-0.02 -1.33L0.06 -1.34L0.09 -1.15L0.03 -1.13ZM0.04 -1.17L0.08 -1.19L0.22 -1.12L0.19 -1.07Z" />
      <circle className="g-skin" cx={SIDE_HAND[0]} cy={SIDE_HAND[1]} r="0.034" />
      {/* head turned three-quarters toward you: he watches you walk past */}
      <path className="g-skin" d="M-0.035 -1.56H0.04V-1.49H-0.035Z" />
      <path className="g-skin" d="M-0.06 -1.72Q0.07 -1.745 0.088 -1.66Q0.094 -1.6 0.062 -1.565Q0.02 -1.538 -0.032 -1.556Q-0.07 -1.6 -0.06 -1.72Z" />
      <circle className="g-eye" cx="0.004" cy="-1.664" r="0.0095" />
      <circle className="g-eye" cx="0.054" cy="-1.664" r="0.0075" />
      <path className="g-line" d="M-0.012 -1.684Q0.004 -1.69 0.02 -1.684M0.042 -1.684Q0.054 -1.688 0.066 -1.682M0.034 -1.664L0.05 -1.622L0.034 -1.616M0.008 -1.594Q0.026 -1.588 0.044 -1.594" />
      {/* galea: flared neck guard, dome, brow peak across the front, both cheek guards */}
      <path className="g-metal" d="M-0.1 -1.69L-0.11 -1.62L-0.18 -1.58L-0.19 -1.6L-0.135 -1.66Z" />
      <path className="g-metal" d="M-0.1 -1.68C-0.1 -1.905 0.11 -1.905 0.106 -1.69Z" />
      <path className="g-band" d="M-0.085 -1.765Q0.01 -1.795 0.098 -1.76" />
      <path className="g-metal" d="M-0.075 -1.7Q0.03 -1.735 0.13 -1.702L0.125 -1.684Q0.03 -1.712 -0.07 -1.684Z" />
      <path className="g-metal" d="M-0.078 -1.688L-0.026 -1.688L-0.02 -1.612Q-0.032 -1.56 -0.062 -1.574L-0.078 -1.622Z" />
      <path className="g-metal" d="M0.084 -1.688L0.104 -1.688L0.1 -1.602Q0.09 -1.574 0.078 -1.59Z" />
      <path className="g-band" d="M-0.062 -1.66Q-0.05 -1.62 -0.04 -1.594" />
      <path className="g-crest" d="M-0.16 -1.79Q-0.12 -2.07 0.06 -2.04Q0.17 -1.98 0.135 -1.85Q0.06 -1.89 0.0 -1.885Q-0.08 -1.87 -0.16 -1.79Z" />
      <path className="g-crest-gold" d="M-0.1 -1.84Q-0.12 -1.94 -0.1 -2.0M0.03 -1.885Q0.05 -1.97 0.06 -2.03" />
      <path className="g-crest-dark" d="M-0.04 -1.875Q-0.04 -1.97 -0.02 -2.04M0.09 -1.87Q0.12 -1.93 0.13 -1.98" />
      <path className="g-metal" d="M-0.02 -1.88H0.03V-1.9H-0.02Z" />
    </g>
  );
}

function Guard({ g }) {
  if (!g.door) return <SideGuard g={g} />;
  const shaftTop = HAND[1] + SPEAR_LEN[1];
  return (
    <g className={`f-guard${g.door ? ' f-guard-door' : ''}`} data-z={g.z} data-x={g.x} data-y={g.y} data-mirror={g.mirror ? 1 : 0} data-k="1.34">
      {/* cloak to the ankles */}
      <path className="g-cloak" d="M-0.24 -1.46Q-0.44 -0.9 -0.38 -0.06Q0 0 0.38 -0.06Q0.44 -0.9 0.24 -1.46Z" />
      <path className="g-fold" d="M-0.33 -1.0Q-0.36 -0.5 -0.31 -0.08M0.33 -1.0Q0.36 -0.5 0.31 -0.08" />
      {/* legs, greaves, sandals */}
      <path className="g-skin" d="M-0.14 -0.72L-0.13 -0.07H-0.045L-0.035 -0.72ZM0.035 -0.72L0.045 -0.07H0.13L0.14 -0.72Z" />
      <path className="g-metal" d="M-0.14 -0.46Q-0.09 -0.5 -0.04 -0.46L-0.045 -0.12H-0.13ZM0.04 -0.46Q0.09 -0.5 0.14 -0.46L0.13 -0.12H0.045Z" />
      <path className="g-band" d="M-0.09 -0.47V-0.13M0.09 -0.47V-0.13" />
      <path className="g-sandal" d="M-0.15 -0.07H-0.03V0H-0.155ZM0.03 -0.07H0.15L0.155 0H0.03Z" />
      {/* tunic hem and two rows of pteruges */}
      <path className="g-tunic" d="M-0.22 -1.0L-0.25 -0.7Q0 -0.66 0.25 -0.7L0.22 -1.0Z" />
      {PTERUGES.map((x) => <path key={x} className="g-pteryx" d={`M${x} -0.97H${x + 0.05}V-0.76Q${x + 0.025} -0.74 ${x} -0.76Z`} />)}
      {PTERUGES.slice(0, 7).map((x) => <path key={`b${x}`} className="g-pteryx g-pteryx-b" d={`M${x + 0.028} -0.97H${x + 0.078}V-0.84H${x + 0.028}Z`} />)}
      {/* muscled cuirass */}
      <path className="g-metal" d="M-0.22 -1.47Q0 -1.51 0.22 -1.47Q0.255 -1.22 0.21 -0.97Q0 -0.93 -0.21 -0.97Q-0.255 -1.22 -0.22 -1.47Z" />
      <path className="g-band" d="M-0.16 -1.31Q-0.08 -1.25 0 -1.3Q0.08 -1.25 0.16 -1.31M0 -1.29V-1.02M-0.08 -1.18Q0 -1.15 0.08 -1.18M-0.075 -1.09Q0 -1.06 0.075 -1.09M-0.2 -1.44Q0 -1.47 0.2 -1.44" />
      <circle className="g-band" cx="0" cy="-1.03" r="0.008" />
      {/* officer's sash */}
      <path className="g-sash" d="M-0.21 -1.03Q0 -0.99 0.21 -1.03L0.21 -0.98Q0 -0.94 -0.21 -0.98Z" />
      <path className="g-sash" d="M0.02 -1.0L0.06 -0.86L0.1 -0.87L0.07 -1.0Z" />
      {/* shoulder guards and their strips */}
      <path className="g-metal" d="M-0.22 -1.48Q-0.36 -1.47 -0.37 -1.33L-0.23 -1.33ZM0.22 -1.48Q0.36 -1.47 0.37 -1.33L0.23 -1.33Z" />
      {[-0.35, -0.3, -0.25, 0.25, 0.3, 0.35].map((x) => <path key={`s${x}`} className="g-pteryx" d={`M${x - 0.022} -1.33H${x + 0.022}V-1.24H${x - 0.022}Z`} />)}
      {/* spear arm */}
      <path className="g-skin" d="M0.24 -1.27L0.33 -1.25L0.35 -1.12L0.27 -1.1ZM0.27 -1.13L0.34 -1.15L0.42 -1.1L0.36 -1.04Z" />
      {/* neck, face, Attic helmet */}
      <path className="g-skin" d="M-0.045 -1.55H0.045V-1.48H-0.045Z" />
      <path className="g-skin" d="M-0.075 -1.67L-0.075 -1.59Q0 -1.5 0.075 -1.59L0.075 -1.67Z" />
      <path className="g-line" d="M-0.035 -1.63H-0.012M0.012 -1.63H0.035M0 -1.63V-1.59M-0.018 -1.565H0.018" />
      {/* galea: flared neck guard behind, dome, ridged brow peak, deep cheek guards */}
      <path className="g-metal" d="M-0.125 -1.66L-0.21 -1.6L-0.2 -1.575L-0.115 -1.62ZM0.125 -1.66L0.21 -1.6L0.2 -1.575L0.115 -1.62Z" />
      <path className="g-metal" d="M-0.125 -1.675C-0.13 -1.9 0.13 -1.9 0.125 -1.675Z" />
      <path className="g-band" d="M-0.1 -1.76Q0 -1.8 0.1 -1.76M0 -1.885V-1.8" />
      <path className="g-metal" d="M-0.15 -1.69Q0 -1.75 0.15 -1.69L0.14 -1.665Q0 -1.71 -0.14 -1.665Z" />
      <path className="g-metal" d="M-0.122 -1.665L-0.128 -1.565Q-0.1 -1.52 -0.068 -1.55L-0.064 -1.6Q-0.07 -1.64 -0.06 -1.665ZM0.122 -1.665L0.128 -1.565Q0.1 -1.52 0.068 -1.55L0.064 -1.6Q0.07 -1.64 0.06 -1.665Z" />
      <path className="g-band" d="M-0.105 -1.64Q-0.098 -1.59 -0.085 -1.56M0.105 -1.64Q0.098 -1.59 0.085 -1.56" />
      {/* transverse crest: a wide red fan across the helmet */}
      <path className="g-crest" d="M-0.055 -1.86Q-0.08 -2.04 -0.05 -2.2Q0 -2.27 0.05 -2.2Q0.08 -2.04 0.055 -1.86Z" />
      <path className="g-crest-gold" d="M-0.03 -1.88Q-0.045 -2.04 -0.025 -2.19M0.03 -1.88Q0.045 -2.04 0.025 -2.19" />
      <path className="g-crest-dark" d="M0 -1.88V-2.23" />
      <path className="g-metal" d="M-0.03 -1.83H0.03V-1.86H-0.03Z" />
      {/* the spear, rotating about the hand */}
      <g className="f-spear" transform={g.door ? `rotate(${SPEAR_CROSS} ${HAND[0]} ${HAND[1]})` : undefined}>
        <path className="g-shaft" d={`M${HAND[0] - 0.015} ${HAND[1] + SPEAR_LEN[0]}V${shaftTop}H${HAND[0] + 0.015}V${HAND[1] + SPEAR_LEN[0]}Z`} />
        <path className="g-metal" d={`M${HAND[0] - 0.025} ${shaftTop + 0.06}H${HAND[0] + 0.025}V${shaftTop}H${HAND[0] - 0.025}Z`} />
        <path className="g-blade" d={`M${HAND[0]} ${shaftTop - 0.52}L${HAND[0] + 0.038} ${shaftTop - 0.2}Q${HAND[0] + 0.04} ${shaftTop - 0.13} ${HAND[0] + 0.012} ${shaftTop - 0.06}H${HAND[0] - 0.012}Q${HAND[0] - 0.04} ${shaftTop - 0.13} ${HAND[0] - 0.038} ${shaftTop - 0.2}Z`} />
        <path className="g-line" d={`M${HAND[0]} ${shaftTop - 0.48}V${shaftTop - 0.07}`} />
      </g>
      <circle className="g-skin" cx={HAND[0]} cy={HAND[1]} r="0.036" />
      {/* scutum: the tall curved legionary shield, gold rim, winged thunderbolt round the boss */}
      <path className="g-shield" d={SCUTUM} />
      <path className="g-shield-rim" d={SCUTUM_RIM} />
      <path className="g-emblem" d={SCUTUM_BOLTS} />
      <path className="g-wing" d={SCUTUM_WINGS} />
      <circle className="g-boss" cx="-0.31" cy="-0.8" r="0.085" />
      <circle className="g-boss-ring" cx="-0.31" cy="-0.8" r="0.05" />
    </g>
  );
}

function Torch({ x }) {
  return (
    <g className="f-torch" data-x={x}>
      <circle className="t-glow" cx="0" cy="-1.0" r="1.9" />
      {/* wall plate, arm and brazier bowl in bronze */}
      <path className="t-bronze" d="M-0.09 0.25H0.09V-0.28H-0.09ZM-0.03 -0.28H0.03V-0.62H-0.03ZM-0.3 -0.62Q0 -0.4 0.3 -0.62L0.34 -0.7H-0.34Z" />
      <path className="t-line" d="M-0.06 0.12H0.06M-0.25 -0.66H0.25M-0.14 -0.58Q0 -0.52 0.14 -0.58" />
      <g className="t-flame">
        <path className="t-flame-outer" d="M0 -1.62C-0.06 -1.34 -0.3 -1.2 -0.26 -0.92C-0.22 -0.74 -0.1 -0.68 0 -0.68C0.1 -0.68 0.22 -0.74 0.26 -0.92C0.3 -1.2 0.1 -1.3 0.04 -1.48C0.02 -1.4 0.08 -1.3 0.06 -1.22C0.02 -1.32 0.02 -1.48 0 -1.62Z" />
        <path className="t-flame-mid" d="M0 -1.3C-0.05 -1.12 -0.18 -1.04 -0.16 -0.88C-0.14 -0.76 -0.06 -0.72 0 -0.72C0.06 -0.72 0.14 -0.76 0.16 -0.88C0.18 -1.04 0.05 -1.12 0 -1.3Z" />
        <path className="t-flame-inner" d="M0 -1.04C-0.03 -0.94 -0.09 -0.9 -0.08 -0.82C-0.07 -0.77 -0.03 -0.75 0 -0.75C0.03 -0.75 0.07 -0.77 0.08 -0.82C0.09 -0.9 0.03 -0.94 0 -1.04Z" />
      </g>
      <g className="t-embers">{[0, 1, 2, 3, 4].map((i) => <circle key={i} cx={(i - 2) * 0.07} cy="-1.2" r="0.022" style={{ '--i': i }} />)}</g>
    </g>
  );
}

function Scene({ svgRef }) {
  return (
    <svg ref={svgRef} className="f-scene" aria-hidden="true">
      <defs>
        <pattern id="f-hatch" width="5" height="5" patternUnits="userSpaceOnUse" patternTransform="rotate(45)">
          <path d="M0 0V5" stroke="#87875a" strokeWidth="1.2" />
        </pattern>
        <radialGradient id="f-light" cx="50%" cy="70%" r="75%">
          <stop offset="0" stopColor="#fffaf0" />
          <stop offset=".35" stopColor="#f5f0e1" />
          <stop offset=".8" stopColor="#c9864f" stopOpacity=".9" />
          <stop offset="1" stopColor="#963232" stopOpacity=".7" />
        </radialGradient>
        <radialGradient id="f-torchglow">
          <stop offset="0" stopColor="#f5c27a" stopOpacity=".7" />
          <stop offset=".45" stopColor="#e0904a" stopOpacity=".28" />
          <stop offset="1" stopColor="#e0904a" stopOpacity="0" />
        </radialGradient>
        <linearGradient id="f-shaftgrad" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#f5f0e1" stopOpacity=".55" />
          <stop offset="1" stopColor="#f5f0e1" stopOpacity="0" />
        </linearGradient>
        <linearGradient id="f-colgrad" x1="0" y1="0" x2="1" y2="0">
          <stop offset="0" stopColor="#fbf8ef" />
          <stop offset=".42" stopColor="#efe9d8" />
          <stop offset="1" stopColor="#c8bfa4" />
        </linearGradient>
        <linearGradient id="f-bronze" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#f0d590" />
          <stop offset=".5" stopColor="#c9a35a" />
          <stop offset="1" stopColor="#8a6a2e" />
        </linearGradient>
        <linearGradient id="f-patina" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#a3a374" />
          <stop offset=".55" stopColor="#87875a" />
          <stop offset="1" stopColor="#5f5f3c" />
        </linearGradient>
        <linearGradient id="f-scutum" x1="0" y1="0" x2="1" y2="0">
          <stop offset="0" stopColor="#5e1a1a" />
          <stop offset=".45" stopColor="#a83c3c" />
          <stop offset=".6" stopColor="#963232" />
          <stop offset="1" stopColor="#4e1414" />
        </linearGradient>
        <linearGradient id="f-cloak" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#a23a3a" />
          <stop offset="1" stopColor="#5a1a1a" />
        </linearGradient>
        <radialGradient id="f-glow" cx="50%" cy="60%" r="60%">
          <stop offset="0" stopColor="#87875a" stopOpacity=".55" />
          <stop offset="1" stopColor="#1e230f" stopOpacity="0" />
        </radialGradient>
      </defs>
      <rect className="f-sky" width="100%" height="100%" />
      <path className="f-ground" />
      <path className="f-floor" />

      {/* the Curia */}
      <g className="f-curia">
        <path className="f-wall" data-part="wall" />
        <path className="f-ashlar" data-part="ashlar" />
        <path className="f-doorway" data-part="doorway" />
        <path className="f-doorway-light" data-part="doorway" fill="url(#f-light)" />
        <g className="f-dust">{Array.from({ length: 18 }, (_, i) => <circle key={i} r="1.6" style={{ '--i': i }} />)}</g>
        <path className="f-frame" data-part="frame" />
        <path className="f-leaf" data-part="leafL" />
        <path className="f-leaf" data-part="leafR" />
        <path className="f-leaf-detail" data-part="leafDetail" />
        <path className="f-studs" data-part="studs" />
        <path className="f-handles" data-part="handles" />
        <path className="f-frame-trim" data-part="frameTrim" />
        <path className="f-bar" data-part="bar" />
        <path className="f-bar-irons" data-part="barIrons" />
        <path className="f-podium" data-part="podium" />
        <path className="f-stairs" data-part="stairs" />
        <path className="f-entab" data-part="entab" />
        <path className="f-pediment" data-part="pediment" />
        <path className="f-wreath" data-part="wreath" />
        <text className="f-frieze" data-part="frieze">NIRMAN · MMXXVII</text>
        <path className="f-shaft" data-part="shaft" fill="url(#f-shaftgrad)" />
        <Torch x={-(DOOR_W + 1.05)} />
        <Torch x={DOOR_W + 1.05} />
      </g>

      <path className="f-beam f-beam-l" />
      <path className="f-beam f-beam-r" />
      <g className="f-cols">
        {Array.from({ length: COUNT * 2 }, (_, i) => (
          <Column key={i} z={FIRST + SPACING * Math.floor(i / 2)} side={i % 2 ? 1 : -1} />
        ))}
        {GUARDS.map((g) => <Guard key={`${g.z}-${g.x}`} g={g} />)}
        {PORCH.map((x) => <Column key={x} z={PORCH_Z} x={x} y={PODIUM} porch />)}
      </g>
    </svg>
  );
}

/** Camera depth and door angle for scroll progress p. */
function stateAt(p) {
  let c;
  const doorPush = 0.5; // the camera keeps creeping forward while the doors swing
  if (p <= P_WALK) c = (p / P_WALK) * END_WALK;
  else if (p <= P_CLIMB) c = END_WALK + ease((p - P_WALK) / (P_CLIMB - P_WALK)) * (NEAR_DOOR - END_WALK);
  else if (p <= P_BAR) c = NEAR_DOOR;
  else if (p <= P_OPEN) c = NEAR_DOOR + ((p - P_BAR) / (P_OPEN - P_BAR)) * doorPush;
  else c = NEAR_DOOR + doorPush + ease(clamp((p - P_OPEN) / (P_ENTER - P_OPEN))) * (INSIDE - NEAR_DOOR - doorPush);
  const spears = ease(clamp((p - P_CLIMB) / (P_SPEARS - P_CLIMB)));
  const step = ease(clamp((p - P_SPEARS) / (P_STEP - P_SPEARS)));
  const bar = ease(clamp((p - P_STEP) / (P_BAR - P_STEP)));
  // heavy doors: slow to start, slow to stop
  const k = clamp((p - P_BAR) / (P_OPEN - P_BAR));
  const open = k * k * (3 - 2 * k);
  const flash = clamp(1 - Math.abs(p - (P_ENTER - 0.012)) / 0.03);
  return { c, theta: open * (Math.PI / 2) * 0.9, spear: SPEAR_CROSS * (1 - spears), spears, step, bar, light: open, flash };
}

/*
 * Look everything up once per scene and keep it: querySelectorAll on every frame was a big part
 * of the cost on phones. The cache lives on the <svg> element.
 */
function sceneCache(svg) {
  if (svg.__fc) return svg.__fc;
  const parts = {};
  svg.querySelectorAll('[data-part]').forEach((el) => { (parts[el.dataset.part] ||= []).push(el); });
  const items = [...svg.querySelectorAll('.f-col, .f-guard')].map((g) => ({
    g,
    z: +g.dataset.z,
    side: +g.dataset.side || 0,
    x: g.dataset.x !== undefined ? +g.dataset.x : undefined,
    y: +(g.dataset.y || 0),
    mx: g.dataset.mirror === '1' ? -1 : 1,
    k: +(g.dataset.k || 1),
    guard: g.classList.contains('f-guard'),
    door: g.classList.contains('f-guard-door'),
    minor: g.dataset.minor === '1',
    spear: g.querySelector('.f-spear'),
    shown: true,
    op: '',
  }));
  const q = (s) => svg.querySelector(s);
  svg.__fc = {
    parts, items,
    ground: q('.f-ground'), floor: q('.f-floor'), beamL: q('.f-beam-l'), beamR: q('.f-beam-r'),
    bar: q('.f-bar'), shaft: q('.f-shaft'), doorLight: q('.f-doorway-light'), dust: q('.f-dust'),
    torches: [...svg.querySelectorAll('.f-torch')], frieze: q('.f-frieze'),
  };
  return svg.__fc;
}

/* lite = phones: no distance fog (per-group opacity forces an offscreen layer for every column
   and guard), every other corridor guard, and tiny far-off figures are skipped altogether */
function render(svg, p, bob = 0, lite = false, V = null) {
  const C = V || sceneCache(svg);
  const w = svg.clientWidth;
  const h = svg.clientHeight;
  if (!w || !h) return;
  const { c, theta, spear, step, bar, light } = stateAt(p);
  if (!V) svg.setAttribute('viewBox', `0 0 ${w} ${h}`);
  const vx = w / 2;
  const hz = h * 0.56;
  const F = Math.min(Math.max(w * 0.22, h * 0.34), w * 0.5);
  const near = 0.3;
  const eye = EYE + bob + PODIUM * clamp((c - END_WALK) / (NEAR_DOOR - END_WALK));
  const P = (x, y, z) => { const d = Math.max(near, z - c); return [vx + (x * F) / d, hz + ((eye - y) * F) / d]; };
  const f2 = (pt) => `${pt[0].toFixed(1)} ${pt[1].toFixed(1)}`;
  const quad = (pts) => `M${pts.map(f2).join('L')}Z`;
  const q3 = (pts) => quad(pts.map(([x, y, z]) => P(x, y, z)));
  const visible = (z) => z - c > 0.42;
  const set = (part, d) => (C.parts[part] || []).forEach((el) => el.setAttribute('d', d));

  // ground and paving (up to the foot of the steps)
  C.ground.setAttribute('d', `M0 ${hz}H${w}V${h}H0Z`);
  let floor = '';
  const zEnd = STAIR_Z;
  if (zEnd > c + near) {
    for (let u = -STREET; u <= STREET + 0.01; u += STREET / 4) floor += `M${f2(P(u, 0, c + near))}L${f2(P(u, 0, zEnd))}`;
    const z0 = Math.ceil((c + near) / 1.3) * 1.3;
    for (let z = z0; z < zEnd; z += 1.3) floor += `M${f2(P(-STREET - 1.5, 0, z))}L${f2(P(STREET + 1.5, 0, z))}`;
  }
  C.floor.setAttribute('d', floor);

  // colonnade beams
  ['l', 'r'].forEach((s) => {
    const x = (s === 'l' ? -1 : 1) * STREET;
    const zn = Math.max(c + near, FIRST - 1.2);
    const zf = FIRST + SPACING * (COUNT - 1) + 1.2;
    const el = s === 'l' ? C.beamL : C.beamR;
    if (zf <= c + near) { el.setAttribute('d', ''); return; }
    el.setAttribute('d', quad([P(x, COL_H, zn), P(x, COL_H, zf), P(x, COL_H + 0.9, zf), P(x, COL_H + 0.9, zn)]));
  });

  // columns and banners
  C.items.forEach((it) => {
    const { g } = it;
    const d = it.z - c;
    const s = F / d;
    // skip: behind or too close, a minor guard on phones, or a guard too small to read
    const hide = d < 0.5 || (lite && it.minor) || (it.guard && !it.door && s * it.k * 2.4 < (lite ? 14 : 8));
    if (hide) { if (it.shown) { g.style.display = 'none'; it.shown = false; } return; }
    if (!it.shown) { g.style.display = ''; it.shown = true; }
    let x0 = it.x !== undefined ? it.x : it.side * STREET;
    if (it.door) x0 += Math.sign(x0) * 0.75 * step;
    const [x, y] = P(x0, it.y, it.z);
    if (!V && (x < -w * 0.6 || x > w * 1.6)) return; // well off screen: leave it be
    g.setAttribute('transform', `translate(${x.toFixed(1)} ${y.toFixed(1)}) scale(${(s * it.k * it.mx).toFixed(3)} ${(s * it.k).toFixed(3)})`);
    if (it.door) it.spear.setAttribute('transform', `rotate(${spear.toFixed(2)} ${HAND[0]} ${HAND[1]})`);
    const nearFade = Math.min(1, Math.max(0, (d - 0.5) / 1.2));
    const fog = lite ? 1 : Math.max(0.28, 1 - Math.max(0, d - 8) / 34); // distant stone melts into the dusk
    const op = nearFade * fog;
    const o = op > 0.985 ? '' : op.toFixed(2); // fully opaque groups get no opacity at all (no offscreen layer)
    if (o !== it.op) { g.style.opacity = o; it.op = o; }
  });

  // ---------- the Curia ----------
  const W = CURIA_Z;
  const top = PODIUM + COL_H; // top of the porch columns
  // podium front face + side, and the steps
  set('podium', visible(PORCH_Z - 0.6) ? q3([[-5.4, 0, PORCH_Z - 0.6], [5.4, 0, PORCH_Z - 0.6], [5.4, PODIUM, PORCH_Z - 0.6], [-5.4, PODIUM, PORCH_Z - 0.6]]) : '');
  let stairs = '';
  for (let k = 0; k < 6; k += 1) {
    const z = STAIR_Z + k * 0.2;
    const y = k * 0.2;
    if (!visible(z)) continue;
    // riser (front face) and tread (top surface back to the next step)
    stairs += q3([[-3.2, y, z], [3.2, y, z], [3.2, y + 0.2, z], [-3.2, y + 0.2, z]]);
    stairs += q3([[-3.2, y + 0.2, z], [3.2, y + 0.2, z], [3.2, y + 0.2, z + 0.2], [-3.2, y + 0.2, z + 0.2]]);
  }
  set('stairs', stairs);
  // cella wall with the doorway cut out (even-odd), plus ashlar coursing
  set('wall', `${q3([[-5, PODIUM, W], [5, PODIUM, W], [5, top, W], [-5, top, W]])}${q3([[-DOOR_W - 0.42, PODIUM, W], [-DOOR_W - 0.42, PODIUM + DOOR_H + 0.62, W], [DOOR_W + 0.42, PODIUM + DOOR_H + 0.62, W], [DOOR_W + 0.42, PODIUM, W]])}`);
  let ashlar = '';
  for (let y = PODIUM + 0.6; y < top; y += 0.6) {
    const a = [[-5, y, W], [-DOOR_W - 0.42, y, W]];
    const b = [[DOOR_W + 0.42, y, W], [5, y, W]];
    if (y > PODIUM + DOOR_H + 0.62) ashlar += `M${f2(P(-5, y, W))}L${f2(P(5, y, W))}`;
    else ashlar += `M${f2(P(...a[0]))}L${f2(P(...a[1]))}M${f2(P(...b[0]))}L${f2(P(...b[1]))}`;
  }
  set('ashlar', ashlar);
  // door frame (architrave) and lintel cornice
  const fx = DOOR_W + 0.42;
  const fy = PODIUM + DOOR_H;
  set('frame', `${q3([[-fx, PODIUM, W], [-DOOR_W, PODIUM, W], [-DOOR_W, fy, W], [DOOR_W, fy, W], [DOOR_W, PODIUM, W], [fx, PODIUM, W], [fx, fy + 0.42, W], [-fx, fy + 0.42, W]])}`
    + q3([[-fx - 0.3, fy + 0.42, W], [fx + 0.3, fy + 0.42, W], [fx + 0.3, fy + 0.62, W], [-fx - 0.3, fy + 0.62, W]]));

  // the doorway behind the leaves: the dark interior
  set('doorway', q3([[-DOOR_W, PODIUM, W], [DOOR_W, PODIUM, W], [DOOR_W, fy, W], [-DOOR_W, fy, W]]));

  // bronze leaves, hinged at the frame, swinging inward (away from you)
  const leafPt = (dir, u, y) => {
    const hx = -dir * DOOR_W; // hinge x: left leaf hinge at -DOOR_W (dir = 1), right at +DOOR_W (dir = -1)
    return P(hx + dir * u * DOOR_W * Math.cos(theta), y, W + u * DOOR_W * Math.sin(theta));
  };
  const leafQuad = (dir, u0, u1, y0, y1) => quad([leafPt(dir, u0, y0), leafPt(dir, u1, y0), leafPt(dir, u1, y1), leafPt(dir, u0, y1)]);
  let detail = '';
  let studs = '';
  let handles = '';
  [1, -1].forEach((dir) => {
    set(dir === 1 ? 'leafL' : 'leafR', leafQuad(dir, 0, 1, PODIUM, fy));
    // 2 x 4 coffered panels, each with an inner moulding and a stud at its centre
    for (let i = 0; i < 2; i += 1) {
      for (let j = 0; j < 4; j += 1) {
        const u0 = 0.1 + i * 0.42;
        const u1 = u0 + 0.36;
        const y0 = PODIUM + 0.35 + j * 1.13;
        const y1 = y0 + 0.98;
        detail += leafQuad(dir, u0, u1, y0, y1) + leafQuad(dir, u0 + 0.06, u1 - 0.06, y0 + 0.14, y1 - 0.14);
        const um = (u0 + u1) / 2;
        const ym = (y0 + y1) / 2;
        studs += leafQuad(dir, um - 0.025, um + 0.025, ym - 0.05, ym + 0.05);
        [[u0, y0], [u1, y0], [u0, y1], [u1, y1]].forEach(([u, y]) => { studs += leafQuad(dir, u - 0.018, u + 0.018, y - 0.035, y + 0.035); });
      }
    }
    // a bronze lion-ring handle near the meeting edge
    handles += leafQuad(dir, 0.83, 0.96, PODIUM + 2.5, PODIUM + 2.86) + leafQuad(dir, 0.86, 0.93, PODIUM + 2.56, PODIUM + 2.8);
  });
  set('leafDetail', detail);
  set('handles', handles);
  // a gilded moulding just inside the door frame
  set('frameTrim', `${q3([[-DOOR_W - 0.08, PODIUM, W], [-DOOR_W - 0.08, fy + 0.08, W], [DOOR_W + 0.08, fy + 0.08, W], [DOOR_W + 0.08, PODIUM, W]]).replace(/Z$/, '')}`
    + q3([[-fx - 0.3, fy + 0.42, W], [fx + 0.3, fy + 0.42, W], [fx + 0.3, fy + 0.47, W], [-fx - 0.3, fy + 0.47, W]]));
  // the oak bar across both leaves, held in iron brackets; it is lifted up and away
  const by = PODIUM + 2.3 + bar * 1.4;
  const bz = W - 0.06 - bar * 0.5;
  set('bar', bar < 0.999 ? q3([[-DOOR_W - 0.25, by, bz], [DOOR_W + 0.25, by, bz], [DOOR_W + 0.25, by + 0.28, bz], [-DOOR_W - 0.25, by + 0.28, bz]]) : '');
  set('barIrons', bar < 0.02 ? [-1.0, -0.2, 0.2, 1.0].map((x) => q3([[x - 0.07, PODIUM + 2.22, W - 0.03], [x + 0.07, PODIUM + 2.22, W - 0.03], [x + 0.07, PODIUM + 2.66, W - 0.03], [x - 0.07, PODIUM + 2.66, W - 0.03]])).join('') : '');
  C.bar.style.opacity = (1 - bar * bar).toFixed(2);
  // light pours out across the podium and down the steps as the doors open
  const lw = DOOR_W * Math.min(1, light * 1.4);
  set('shaft', light > 0.01 ? q3([[-lw, PODIUM + 0.01, W], [lw, PODIUM + 0.01, W], [lw + 1.6 * light, PODIUM + 0.01, PORCH_Z - 0.6], [lw + 2.4 * light, 0.01, STAIR_Z - 2.4], [-lw - 2.4 * light, 0.01, STAIR_Z - 2.4], [-lw - 1.6 * light, PODIUM + 0.01, PORCH_Z - 0.6]]) : '');
  C.shaft.style.opacity = light.toFixed(2);
  C.doorLight.style.opacity = light.toFixed(2);
  const { dust } = C;
  const [dx0, dy0] = P(-DOOR_W, PODIUM, W);
  const [dx1, dy1] = P(DOOR_W, fy, W);
  dust.style.opacity = (light * 0.9).toFixed(2);
  dust.setAttribute('transform', `translate(${dx0.toFixed(1)} ${dy1.toFixed(1)}) scale(${((dx1 - dx0) / 100).toFixed(3)} ${((dy0 - dy1) / 100).toFixed(3)})`);
  C.torches.forEach((t) => {
    const d = W - 0.05 - c;
    if (d < 0.5) { t.style.display = 'none'; return; }
    t.style.display = '';
    const [tx, ty] = P(+t.dataset.x, PODIUM + 3.0, W - 0.05);
    t.setAttribute('transform', `translate(${tx.toFixed(1)} ${ty.toFixed(1)}) scale(${((F / d) * 1.25).toFixed(3)})`);
  });
  set('studs', studs);

  // porch entablature (with inscription), pediment, and a wreath in the tympanum
  const pz = PORCH_Z;
  const showPorch = visible(pz);
  set('entab', showPorch ? q3([[-5.4, top, pz], [5.4, top, pz], [5.4, top + 1.0, pz], [-5.4, top + 1.0, pz]]) + q3([[-5.7, top + 1.0, pz], [5.7, top + 1.0, pz], [5.7, top + 1.2, pz], [-5.7, top + 1.2, pz]]) : '');
  set('pediment', showPorch ? q3([[-5.7, top + 1.2, pz], [5.7, top + 1.2, pz], [0, top + 3.2, pz]]) : '');
  if (showPorch) {
    const [cx, cy] = P(0, top + 1.95, pz);
    const r = (0.48 * F) / (pz - c);
    // a lotus rosette in the tympanum, inside the Roman wreath ring
    let lotus = `M${(cx - r).toFixed(1)} ${cy.toFixed(1)}a${r.toFixed(1)} ${r.toFixed(1)} 0 1 0 ${(2 * r).toFixed(1)} 0a${r.toFixed(1)} ${r.toFixed(1)} 0 1 0 ${(-2 * r).toFixed(1)} 0`;
    const pt = (rr, a) => `${(cx + rr * Math.cos(a)).toFixed(1)} ${(cy + rr * Math.sin(a)).toFixed(1)}`;
    for (let k = 0; k < 8; k += 1) {
      const a = (k / 8) * Math.PI * 2 - Math.PI / 2;
      lotus += `M${pt(r * 0.3, a - 0.32)}Q${pt(r * 0.95, a)} ${pt(r * 0.3, a + 0.32)}`;
    }
    set('wreath', lotus);
  } else set('wreath', '');
  const t = C.frieze;
  if (showPorch) {
    const [tx, ty] = P(0, top + 0.36, pz);
    t.setAttribute('x', tx.toFixed(1));
    t.setAttribute('y', ty.toFixed(1));
    t.style.fontSize = `${((0.5 * F) / (pz - c)).toFixed(1)}px`;
    t.style.display = '';
  } else t.style.display = 'none';
}


/* =====================================================================
   Canvas backend for phones.
   The same render() runs, but into a "virtual" scene (plain objects that just remember the
   attributes it sets), and drawCanvas() paints that onto one <canvas>. The repeated figures
   (columns, guards, torches) are baked once into bitmaps from the real SVG, so a frame is a few
   dozen drawImage calls and a handful of paths, instead of the browser restyling, laying out and
   re-rasterising ~1,000 SVG nodes. The SVG stays in the page (hidden) as the source of truth.
   ===================================================================== */
function fake(extra = {}) {
  return { attrs: {}, style: {}, dataset: {}, setAttribute(k, v) { this.attrs[k] = v; }, ...extra };
}

export function virtualCache(svg) {
  const real = sceneCache(svg);
  const parts = {};
  Object.keys(real.parts).forEach((k) => { parts[k] = [fake()]; });
  return {
    parts,
    items: real.items.map((it) => ({ ...it, g: fake(), spear: it.spear ? fake() : null, shown: true, op: '' })),
    ground: fake(), floor: fake(), beamL: fake(), beamR: fake(), bar: fake(), shaft: fake(), doorLight: fake(), dust: fake(),
    torches: real.torches.map((t) => fake({ dataset: { x: t.dataset.x } })),
    frieze: fake(),
  };
}

const PROPS = ['fill', 'fill-opacity', 'stroke', 'stroke-opacity', 'stroke-width', 'stroke-linejoin', 'stroke-linecap', 'stroke-dasharray', 'opacity', 'fill-rule'];

/* draw one figure, as vectors, into a bitmap (its own group transform is left out) */
function bake(svg, src, [x0, y0, bw, bh], res, omit) {
  const clone = src.cloneNode(true);
  const from = [...src.querySelectorAll('*')];
  const to = [...clone.querySelectorAll('*')];
  const drop = [];
  from.forEach((el, i) => {
    const cs = getComputedStyle(el);
    const out = to[i];
    if (omit && el.matches(omit)) drop.push(out);
    PROPS.forEach((k) => {
      let v = cs.getPropertyValue(k);
      if (!v) return;
      if (k === 'stroke-width') v = String(parseFloat(v) * 2.2); // live strokes are screen-width; match their weight
      out.setAttribute(k, v);
    });
    out.removeAttribute('class');
    out.removeAttribute('style');
    out.setAttribute('vector-effect', 'non-scaling-stroke');
  });
  drop.forEach((n) => n.remove());
  const W = Math.round(bw * res);
  const H = Math.round(bh * res);
  const defs = svg.querySelector('defs')?.outerHTML || '';
  const markup = `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="${x0} ${y0} ${bw} ${bh}">${defs}${clone.innerHTML}</svg>`;
  return new Promise((resolve) => {
    const img = new Image();
    img.onload = () => {
      const cv = document.createElement('canvas');
      cv.width = W;
      cv.height = H;
      cv.getContext('2d').drawImage(img, 0, 0, W, H);
      resolve({ cv, box: [x0, y0, bw, bh] });
    };
    img.onerror = () => resolve(null);
    img.src = `data:image/svg+xml;charset=utf-8,${encodeURIComponent(markup)}`;
  });
}

const SPEAR_TOP = HAND[1] + SPEAR_LEN[1];
export async function buildSprites(svg) {
  const q = (s) => svg.querySelector(s);
  const [column, side, door, spear, torch] = await Promise.all([
    bake(svg, q('.f-col'), [-COL_R * 1.6, -COL_H - 0.04, COL_R * 3.2, COL_H + 0.08], 160),
    bake(svg, q('.f-guard-side'), [-0.32, -2.7, 0.72, 2.76], 380),
    bake(svg, q('.f-guard-door'), [-0.6, -2.3, 1.1, 2.36], 380, '.f-spear'),
    bake(svg, q('.f-guard-door .f-spear'), [HAND[0] - 0.06, SPEAR_TOP - 0.56, 0.12, SPEAR_LEN[0] - SPEAR_LEN[1] + 0.6], 380),
    bake(svg, q('.f-torch'), [-2, -3, 4, 3.4], 90),
  ]);
  if (!column || !side || !door || !spear || !torch) return null;
  // flat styles for the paths, read once from the live SVG's CSS
  const look = (sel) => {
    const el = q(sel);
    if (!el) return {};
    const cs = getComputedStyle(el);
    return { fill: cs.fill, stroke: cs.stroke, sw: parseFloat(cs.strokeWidth) || 0, rule: cs.fillRule === 'evenodd' ? 'evenodd' : 'nonzero' };
  };
  const styles = {};
  [['sky', '.f-sky'], ['ground', '.f-ground'], ['floor', '.f-floor'], ['beam', '.f-beam'], ['wall', '.f-wall'], ['ashlar', '.f-ashlar'],
    ['doorway', '.f-doorway'], ['frame', '.f-frame'], ['leaf', '.f-leaf'], ['leafDetail', '.f-leaf-detail'], ['studs', '.f-studs'],
    ['handles', '.f-handles'], ['frameTrim', '.f-frame-trim'], ['bar', '.f-bar'], ['barIrons', '.f-bar-irons'], ['podium', '.f-podium'],
    ['stairs', '.f-stairs'], ['entab', '.f-entab'], ['pediment', '.f-pediment'], ['wreath', '.f-wreath'], ['frieze', '.f-frieze']].forEach(([k, s]) => { styles[k] = look(s); });
  // gradients the canvas can't borrow: plain stand-ins in the same colours
  styles.leaf.fill = '#87875a';
  styles.handles.fill = '#c9a35a';
  return { column, side, door, spear, torch, styles };
}

const TRANSFORM = /translate\(([-\d.]+) ([-\d.]+)\)\s*scale\(([-\d.]+)(?: ([-\d.]+))?\)/;
function sprite(ctx, s) {
  const [x0, y0, bw, bh] = s.box;
  ctx.drawImage(s.cv, x0, y0, bw, bh);
}

export function drawCanvas(canvas, svg, V, S) {
  const w = svg.clientWidth;
  const h = svg.clientHeight;
  if (!w || !h) return;
  // 1.5x is sharp enough for a moving scene and keeps the per-frame fill cost down on phones
  const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
  if (canvas.width !== Math.round(w * dpr) || canvas.height !== Math.round(h * dpr)) {
    canvas.width = Math.round(w * dpr);
    canvas.height = Math.round(h * dpr);
  }
  const ctx = canvas.getContext('2d');
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  const st = S.styles;
  const path = (d, look, { opacity = 1, fill, stroke } = {}) => {
    if (!d) return;
    const p2 = new Path2D(d);
    ctx.globalAlpha = opacity;
    const f = fill || look.fill;
    if (f && f !== 'none' && !f.startsWith('url')) { ctx.fillStyle = f; ctx.fill(p2, look.rule || 'nonzero'); }
    const s = stroke || look.stroke;
    if (s && s !== 'none' && look.sw) { ctx.strokeStyle = s; ctx.lineWidth = look.sw; ctx.lineJoin = 'round'; ctx.stroke(p2); }
    ctx.globalAlpha = 1;
  };
  const part = (k) => V.parts[k]?.[0]?.attrs.d || '';
  const num = (v, dflt = 1) => (v === '' || v == null ? dflt : +v);

  ctx.fillStyle = st.sky.fill;
  ctx.fillRect(0, 0, w, h);
  path(V.ground.attrs.d, st.ground);
  path(V.floor.attrs.d, st.floor);

  // the Curia
  path(part('wall'), st.wall);
  path(part('ashlar'), st.ashlar);
  path(part('doorway'), st.doorway);
  const light = num(V.doorLight.style.opacity, 0);
  if (light > 0.01 && part('doorway')) {
    const p2 = new Path2D(part('doorway'));
    const g = ctx.createRadialGradient(w / 2, h * 0.62, 0, w / 2, h * 0.62, Math.max(w, h) * 0.5);
    g.addColorStop(0, '#fffaf0'); g.addColorStop(0.35, '#f5f0e1'); g.addColorStop(0.8, 'rgba(201,134,79,.9)'); g.addColorStop(1, 'rgba(150,50,50,.7)');
    ctx.globalAlpha = light; ctx.fillStyle = g; ctx.fill(p2); ctx.globalAlpha = 1;
  }
  path(part('frame'), st.frame);
  path(part('leafL'), st.leaf);
  path(part('leafR'), st.leaf);
  path(part('leafDetail'), st.leafDetail);
  path(part('studs'), st.studs);
  path(part('handles'), st.handles);
  path(part('frameTrim'), st.frameTrim);
  path(part('bar'), st.bar, { opacity: num(V.bar.style.opacity) });
  path(part('barIrons'), st.barIrons);
  path(part('podium'), st.podium);
  path(part('stairs'), st.stairs);
  path(part('entab'), st.entab);
  path(part('pediment'), st.pediment);
  path(part('wreath'), st.wreath);
  const fr = V.frieze;
  if (fr.style.display !== 'none' && fr.attrs.x) {
    ctx.fillStyle = st.frieze.fill;
    ctx.font = `700 ${fr.style.fontSize} Cinzel, Georgia, serif`;
    ctx.textAlign = 'center';
    if ('letterSpacing' in ctx) ctx.letterSpacing = `${parseFloat(fr.style.fontSize) * 0.3}px`;
    ctx.fillText('NIRMAN · MMXXVII', +fr.attrs.x, +fr.attrs.y);
    if ('letterSpacing' in ctx) ctx.letterSpacing = '0px';
  }
  if (light > 0.01 && part('shaft')) {
    ctx.globalAlpha = light * 0.45; ctx.fillStyle = '#f5f0e1'; ctx.fill(new Path2D(part('shaft'))); ctx.globalAlpha = 1;
  }
  V.torches.forEach((t) => {
    if (t.style.display === 'none' || !t.attrs.transform) return;
    const m = TRANSFORM.exec(t.attrs.transform);
    if (!m) return;
    ctx.save();
    ctx.translate(+m[1], +m[2]);
    const sc = +m[3] * (1 + Math.sin(performance.now() / 90) * 0.02); // a little flicker
    ctx.scale(sc, sc);
    sprite(ctx, S.torch);
    ctx.restore();
  });
  path(V.beamL.attrs.d, st.beam);
  path(V.beamR.attrs.d, st.beam);

  // columns and guards, far to near
  const list = V.items.filter((it) => it.shown && it.g.attrs.transform).sort((a, b) => b.z - a.z);
  list.forEach((it) => {
    const m = TRANSFORM.exec(it.g.attrs.transform);
    if (!m) return;
    ctx.save();
    ctx.globalAlpha = num(it.g.style.opacity);
    ctx.translate(+m[1], +m[2]);
    ctx.scale(+m[3], +(m[4] ?? m[3]));
    if (!it.guard) sprite(ctx, S.column);
    else if (!it.door) sprite(ctx, S.side);
    else {
      sprite(ctx, S.door);
      const r = /rotate\(([-\d.]+)/.exec(it.spear.attrs.transform || '');
      ctx.translate(HAND[0], HAND[1]);
      ctx.rotate(((r ? +r[1] : SPEAR_CROSS) * Math.PI) / 180);
      ctx.translate(-HAND[0], -HAND[1]);
      sprite(ctx, S.spear);
    }
    ctx.restore();
  });
}

export { Scene, render, stateAt, P_WALK };
