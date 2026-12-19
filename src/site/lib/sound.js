/* Tiny WebAudio synth. Starts muted-safe: the AudioContext is only
   created on the first user gesture (the first tap on the game). */
let ctx = null;
let muted = false;
try { muted = localStorage.getItem('nirman-muted') === '1'; } catch { /* ignore */ }

export const isMuted = () => muted;
export function setMuted(v) {
  muted = v;
  try { localStorage.setItem('nirman-muted', v ? '1' : '0'); } catch { /* ignore */ }
}
function ac() {
  if (muted) return null;
  if (!ctx) { try { ctx = new (window.AudioContext || window.webkitAudioContext)(); } catch { return null; } }
  if (ctx.state === 'suspended') ctx.resume();
  return ctx;
}

function tone(freq, dur, type = 'triangle', vol = 0.08, slide = 0, delay = 0) {
  const c = ac();
  if (!c) return;
  const t = c.currentTime + delay;
  const o = c.createOscillator();
  const g = c.createGain();
  o.type = type;
  o.frequency.setValueAtTime(freq, t);
  if (slide) o.frequency.exponentialRampToValueAtTime(Math.max(40, freq + slide), t + dur);
  g.gain.setValueAtTime(0.0001, t);
  g.gain.exponentialRampToValueAtTime(vol, t + 0.01);
  g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  o.connect(g).connect(c.destination);
  o.start(t);
  o.stop(t + dur + 0.05);
}

// pentatonic scale so perfect-combo chimes always sound musical
const SCALE = [0, 2, 4, 7, 9, 12, 14, 16, 19, 21, 24];
export function sfx(name, n = 0) {
  switch (name) {
    case 'drop': tone(180, 0.12, 'triangle', 0.12, -60); tone(90, 0.1, 'sine', 0.1); break;
    case 'perfect': {
      const semi = SCALE[Math.min(SCALE.length - 1, n - 1)];
      const f = 440 * 2 ** (semi / 12);
      tone(f, 0.25, 'triangle', 0.09); tone(f * 2, 0.18, 'sine', 0.03, 0, 0.02);
      break;
    }
    case 'miss': tone(220, 0.5, 'sawtooth', 0.05, -160); break;
    case 'start': tone(392, 0.12, 'square', 0.04); tone(587, 0.18, 'square', 0.04, 0, 0.09); break;
    case 'landmark': [523, 659, 784, 1046].forEach((f, i) => tone(f, 0.16, 'square', 0.035, 0, i * 0.07)); break;
    case 'tick': tone(1200, 0.03, 'square', 0.02); break;
    case 'good': tone(660, 0.12, 'triangle', 0.07); break;
    case 'gold': [784, 988, 1175].forEach((f, i) => tone(f, 0.14, 'triangle', 0.06, 0, i * 0.06)); break;
    default: break;
  }
}
