import { useCallback, useEffect, useRef, useState } from 'react';
import { sfx } from '../lib/sound.js';
import { getBest, saveBest } from '../lib/best.js';

/* CHARIOT DASH: three lanes of the Circus Maximus.
   Swerve with ← → (or tap the left / right half). Dodge rocks,
   amphorae and rival chariots; grab the gold. It only gets faster. */

const H = 520;
const WALL = 30;
const SAND = '#E6DECA';
const SEPIA = '#2D0000';
const RED = '#963232';
const GOLD = '#D6C28E';
const LINEN = '#F5F0E1';

function roundRect(x, X, Y, w, h, r) {
  x.beginPath(); x.roundRect(X, Y, w, h, r); x.fill();
}

function drawChariot(x, cx, cy, body, plume, t) {
  // horses
  const bob = Math.sin(t * 18) * 1.5;
  x.fillStyle = '#5C1F1F';
  roundRect(x, cx - 15, cy - 46 + bob, 11, 26, 5);
  roundRect(x, cx + 4, cy - 46 - bob, 11, 26, 5);
  x.fillStyle = '#2D0000';
  roundRect(x, cx - 14, cy - 52 + bob, 9, 10, 4);
  roundRect(x, cx + 5, cy - 52 - bob, 9, 10, 4);
  // reins
  x.strokeStyle = SEPIA; x.lineWidth = 1.5;
  x.beginPath(); x.moveTo(cx - 6, cy - 22); x.lineTo(cx - 9, cy - 34); x.moveTo(cx + 6, cy - 22); x.lineTo(cx + 9, cy - 34); x.stroke();
  // wheels
  x.fillStyle = SEPIA;
  roundRect(x, cx - 21, cy - 12, 6, 22, 2);
  roundRect(x, cx + 15, cy - 12, 6, 22, 2);
  // car
  x.fillStyle = body;
  x.beginPath(); x.moveTo(cx - 16, cy + 10); x.lineTo(cx - 16, cy - 10); x.quadraticCurveTo(cx, cy - 24, cx + 16, cy - 10); x.lineTo(cx + 16, cy + 10); x.closePath(); x.fill();
  x.strokeStyle = SEPIA; x.lineWidth = 2; x.stroke();
  // driver
  x.fillStyle = '#ECE3C8';
  x.beginPath(); x.arc(cx, cy - 2, 6, 0, Math.PI * 2); x.fill();
  x.fillStyle = plume;
  x.beginPath(); x.ellipse(cx, cy - 2, 2.5, 7, 0, 0, Math.PI * 2); x.fill();
}

function drawRock(x, cx, cy) {
  x.fillStyle = '#87875A';
  x.beginPath(); x.moveTo(cx - 18, cy + 10); x.lineTo(cx - 14, cy - 10); x.lineTo(cx, cy - 16); x.lineTo(cx + 16, cy - 8); x.lineTo(cx + 18, cy + 10); x.closePath(); x.fill();
  x.strokeStyle = SEPIA; x.lineWidth = 2; x.stroke();
  x.fillStyle = '#B5B496'; x.beginPath(); x.moveTo(cx - 10, cy - 8); x.lineTo(cx, cy - 13); x.lineTo(cx + 8, cy - 6); x.closePath(); x.fill();
}

function drawAmphora(x, cx, cy) {
  x.fillStyle = '#B45A5A';
  x.beginPath(); x.ellipse(cx, cy + 2, 12, 16, 0, 0, Math.PI * 2); x.fill();
  x.strokeStyle = SEPIA; x.lineWidth = 2; x.stroke();
  x.fillRect(cx - 4, cy - 20, 8, 8);
  x.strokeRect(cx - 4, cy - 20, 8, 8);
  x.beginPath(); x.arc(cx - 9, cy - 10, 4, Math.PI * 0.5, Math.PI * 1.5); x.arc(cx + 9, cy - 10, 4, Math.PI * 1.5, Math.PI * 0.5); x.stroke();
  x.strokeStyle = SEPIA; x.beginPath(); x.moveTo(cx - 10, cy + 2); x.lineTo(cx + 10, cy + 2); x.stroke();
}

function drawCoin(x, cx, cy, t) {
  const w = Math.abs(Math.cos(t * 5)) * 11 + 2;
  x.fillStyle = GOLD;
  x.beginPath(); x.ellipse(cx, cy, w, 12, 0, 0, Math.PI * 2); x.fill();
  x.strokeStyle = SEPIA; x.lineWidth = 2; x.stroke();
  if (w > 7) { x.fillStyle = SEPIA; x.font = '700 12px Silkscreen, monospace'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText('N', cx, cy + 1); }
}

export default function ChariotDash({ onEnd }) {
  const wrap = useRef(null);
  const canvas = useRef(null);
  const st = useRef(null);
  const raf = useRef(0);
  const [phase, setPhase] = useState('idle');
  const [score, setScore] = useState(0);
  const [best, setBest] = useState(() => getBest('chariot') || 0);

  const W = () => Math.min(460, wrap.current?.clientWidth || 360);

  const draw = useCallback((t) => {
    const c = canvas.current; const s = st.current;
    if (!c || !s) return;
    const w = s.W;
    const dpr = Math.min(2, window.devicePixelRatio || 1);
    if (c.width !== Math.round(w * dpr)) { c.width = Math.round(w * dpr); c.height = Math.round(H * dpr); c.style.width = `${w}px`; c.style.height = `${H}px`; }
    const x = c.getContext('2d');
    x.setTransform(dpr, 0, 0, dpr, 0, 0);
    const shake = s.shake > 0 ? (Math.random() - 0.5) * 10 * s.shake : 0;
    x.save(); x.translate(shake, 0);

    // sand + lane lines
    x.fillStyle = SAND; x.fillRect(0, 0, w, H);
    const laneW = (w - WALL * 2) / 3;
    x.strokeStyle = 'rgba(45,0,0,.22)'; x.lineWidth = 3; x.setLineDash([22, 22]);
    x.lineDashOffset = -s.dist % 44;
    for (let i = 1; i < 3; i++) { x.beginPath(); x.moveTo(WALL + laneW * i, 0); x.lineTo(WALL + laneW * i, H); x.stroke(); }
    x.setLineDash([]);
    // tracks in the sand
    x.fillStyle = 'rgba(120,90,50,.08)';
    for (let i = 0; i < 3; i++) { x.fillRect(WALL + laneW * i + laneW / 2 - 19, 0, 4, H); x.fillRect(WALL + laneW * i + laneW / 2 + 15, 0, 4, H); }

    // spina walls with columns
    [0, w - WALL].forEach((wx) => {
      x.fillStyle = '#B5B496'; x.fillRect(wx, 0, WALL, H);
      x.fillStyle = SEPIA; x.fillRect(wx === 0 ? WALL - 3 : wx, 0, 3, H);
      for (let y = (s.dist * 1) % 90 - 90; y < H; y += 90) {
        x.fillStyle = LINEN; roundRect(x, wx + 7, y, WALL - 14, 34, 3);
        x.fillStyle = RED; x.fillRect(wx + 5, y + 36, WALL - 10, 5);
      }
    });

    const lx = (lane) => WALL + laneW * lane + laneW / 2;
    s.objs.forEach((o) => {
      const cx = lx(o.lane);
      if (o.type === 'rock') drawRock(x, cx, o.y);
      else if (o.type === 'amphora') drawAmphora(x, cx, o.y);
      else if (o.type === 'rival') drawChariot(x, cx, o.y, '#5A6236', LINEN, t + o.lane);
      else if (o.type === 'coin' && !o.got) drawCoin(x, cx, o.y, t + o.y * 0.01);
    });
    // dust
    s.dust.forEach((d) => { x.fillStyle = `rgba(160,130,90,${d.a})`; x.beginPath(); x.arc(d.x, d.y, d.r, 0, Math.PI * 2); x.fill(); });
    // player
    drawChariot(x, s.px, H - 70, RED, GOLD, t);

    // HUD
    x.fillStyle = SEPIA; roundRect(x, WALL + 8, 10, 112, 30, 8);
    x.fillStyle = LINEN; x.font = '700 15px Silkscreen, monospace'; x.textAlign = 'left'; x.textBaseline = 'middle';
    x.fillText(String(s.score).padStart(5, '0'), WALL + 18, 26);
    x.fillStyle = GOLD; roundRect(x, w - WALL - 78, 10, 70, 30, 8);
    x.fillStyle = SEPIA; x.textAlign = 'center'; x.fillText(`◉ ${s.coins}`, w - WALL - 43, 26);
    if (s.lapFlash > 0) {
      x.globalAlpha = Math.min(1, s.lapFlash);
      x.fillStyle = RED; roundRect(x, w / 2 - 70, H / 2 - 60, 140, 40, 10);
      x.fillStyle = LINEN; x.font = '700 18px Silkscreen, monospace'; x.fillText(`LAP ${s.lapName}`, w / 2, H / 2 - 40);
      x.globalAlpha = 1;
    }
    x.restore();
  }, []);

  const fresh = () => {
    const w = W();
    return { W: w, lane: 1, px: WALL + ((w - WALL * 2) / 3) * 1.5, objs: [], dust: [], dist: 0, speed: 280, spawn: 0, score: 0, coins: 0, shake: 0, lap: 0, lapFlash: 0, lapName: '', last: performance.now(), dead: false };
  };

  const loop = useCallback((now) => {
    const s = st.current;
    const dt = Math.min(0.04, (now - s.last) / 1000);
    s.last = now;
    const t = now / 1000;
    const laneW = (s.W - WALL * 2) / 3;
    if (!s.dead) {
      s.speed = Math.min(700, s.speed + dt * 14);
      s.dist += s.speed * dt;
      s.score = Math.floor(s.dist / 12) + s.coins * 25;
      // lane swerve
      const target = WALL + laneW * s.lane + laneW / 2;
      s.px += (target - s.px) * Math.min(1, dt * 16);
      // spawn rows
      s.spawn -= s.speed * dt;
      if (s.spawn <= 0) {
        s.spawn = 170 + Math.random() * 80;
        const lanes = [0, 1, 2].sort(() => Math.random() - 0.5);
        const blocks = Math.random() < Math.min(0.55, 0.15 + s.dist / 12000) ? 2 : 1;
        for (let i = 0; i < blocks; i++) {
          const r = Math.random();
          s.objs.push({ lane: lanes[i], y: -40, type: r < 0.45 ? 'rock' : r < 0.75 ? 'amphora' : 'rival' });
        }
        if (Math.random() < 0.6) s.objs.push({ lane: lanes[2], y: -40 - Math.random() * 60, type: 'coin' });
      }
      const lap = Math.floor(s.score / 400);
      if (lap > s.lap) { s.lap = lap; s.lapFlash = 1.6; s.lapName = ['I', 'II', 'III', 'IV', 'V', 'VI', 'VII', 'VIII', 'IX', 'X'][Math.min(9, lap)]; sfx('landmark'); }
    }
    s.lapFlash = Math.max(0, s.lapFlash - dt);
    s.shake = Math.max(0, s.shake - dt * 2);
    const py = H - 70;
    s.objs.forEach((o) => {
      o.y += s.speed * dt * (o.type === 'rival' ? 0.6 : 1);
      if (s.dead) return;
      const ox = WALL + laneW * o.lane + laneW / 2;
      if (Math.abs(ox - s.px) < laneW * 0.55 && Math.abs(o.y - py) < (o.type === 'rival' ? 46 : 30)) {
        if (o.type === 'coin') { if (!o.got) { o.got = true; s.coins += 1; sfx('perfect', Math.min(8, (s.coins % 8) + 1)); } }
        else { s.dead = true; s.shake = 1; sfx('miss'); end(); }
      }
    });
    s.objs = s.objs.filter((o) => o.y < H + 80);
    if (!s.dead && Math.random() < 0.6) s.dust.push({ x: s.px + (Math.random() - 0.5) * 30, y: H - 56, r: 2 + Math.random() * 3, a: 0.5 });
    s.dust.forEach((d) => { d.y += s.speed * dt * 0.5; d.a -= dt * 1.2; d.r += dt * 6; });
    s.dust = s.dust.filter((d) => d.a > 0);
    draw(t);
    setScore(s.score);
    if (!s.dead || s.shake > 0) raf.current = requestAnimationFrame(loop);
  }, [draw]); // eslint-disable-line react-hooks/exhaustive-deps

  function end() {
    const s = st.current;
    if (saveBest('chariot', s.score)) setBest(s.score);
    setPhase('over');
    onEnd && onEnd();
  }

  const start = () => {
    cancelAnimationFrame(raf.current);
    st.current = fresh();
    setPhase('play'); setScore(0);
    sfx('start');
    raf.current = requestAnimationFrame(loop);
  };

  const steer = (dir) => {
    const s = st.current;
    if (phase !== 'play' || !s || s.dead) return;
    s.lane = Math.max(0, Math.min(2, s.lane + dir));
    sfx('tick');
  };

  useEffect(() => {
    st.current = fresh();
    st.current.objs = [{ lane: 0, y: 120, type: 'rock' }, { lane: 2, y: 220, type: 'rival' }, { lane: 1, y: 300, type: 'coin' }];
    draw(0);
    return () => cancelAnimationFrame(raf.current);
  }, [draw]); // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => {
    const k = (e) => {
      if (phase !== 'play') return;
      if (['ArrowLeft', 'a', 'A'].includes(e.key)) { e.preventDefault(); steer(-1); }
      if (['ArrowRight', 'd', 'D'].includes(e.key)) { e.preventDefault(); steer(1); }
    };
    window.addEventListener('keydown', k);
    return () => window.removeEventListener('keydown', k);
  });

  const onPointer = (e) => {
    if (phase !== 'play') { start(); return; }
    const r = e.currentTarget.getBoundingClientRect();
    steer(e.clientX - r.left < r.width / 2 ? -1 : 1);
  };

  return (
    <div className="mini">
      <div className="mini-head">
        <h3>Chariot Dash</h3>
        <p>← → or tap left / right to swerve. Dodge, grab the gold.</p>
      </div>
      <div className="chariot" ref={wrap}>
        <button className="chariot-canvas" onPointerDown={(e) => { e.preventDefault(); onPointer(e); }}
          onKeyDown={(e) => { if ((e.key === ' ' || e.key === 'Enter') && phase !== 'play') { e.preventDefault(); start(); } }}
          aria-label={phase === 'play' ? 'Chariot race in progress, use arrow keys' : 'Start Chariot Dash'}>
          <canvas ref={canvas} />
          {phase !== 'play' && (
            <span className="mini-overlay">
              {phase === 'over' ? (
                <><b className="mini-big">{score}</b><span>{score >= best && score > 0 ? 'New record!' : `Best ${best}`}</span><em>Tap to race again</em></>
              ) : (
                <><b>Circus Maximus</b><span>Best {best}</span><em>Tap to race</em></>
              )}
            </span>
          )}
        </button>
      </div>
    </div>
  );
}
