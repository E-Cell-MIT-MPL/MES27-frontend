/* Small line icons, drawn in currentColor. */
const P = { fill: 'none', stroke: 'currentColor', strokeWidth: 2.2, strokeLinecap: 'round', strokeLinejoin: 'round' };

export function Icon({ name, size = 40 }) {
  const s = { width: size, height: size, viewBox: '0 0 48 48', 'aria-hidden': true };
  switch (name) {
    case 'arch': return <svg {...s}><g {...P}><path d="M6 42V16h36v26M14 42V30a10 10 0 0 1 20 0v12M3 16h42M8 10h32v6" /></g></svg>;
    case 'column': return <svg {...s}><g {...P}><path d="M12 8h24M14 12h20M16 12v26M22 12v26M26 12v26M32 12v26M12 38h24M9 42h30" /></g></svg>;
    case 'laurel': return <svg {...s}><g {...P}><path d="M24 42C13 37 8 28 10 12M24 42c11-5 16-14 14-30" />{[16, 22, 28, 34].map((y, i) => <g key={y}><path d={`M${11 + i} ${y}q-6-2-7-7q6 0 7 7`} /><path d={`M${37 - i} ${y}q6-2 7-7q-6 0-7 7`} /></g>)}</g></svg>;
    case 'coin': return <svg {...s}><g {...P}><circle cx="24" cy="24" r="17" /><circle cx="24" cy="24" r="12" strokeDasharray="2 3" /><path d="M20 30V18l8 12V18" /></g></svg>;
    case 'mic': return <svg {...s}><g {...P}><rect x="18" y="6" width="12" height="22" rx="6" /><path d="M12 22a12 12 0 0 0 24 0M24 34v8M17 42h14" /></g></svg>;
    case 'bulb': return <svg {...s}><g {...P}><path d="M17 30a12 12 0 1 1 14 0v5H17zM19 40h10M21 44h6" /></g></svg>;
    case 'tent': return <svg {...s}><g {...P}><path d="M4 42h40M8 42 24 10l16 32M24 10v32M18 42l6-10 6 10" /></g></svg>;
    case 'people': return <svg {...s}><g {...P}><circle cx="17" cy="16" r="6" /><circle cx="33" cy="18" r="5" /><path d="M6 40c0-7 5-12 11-12s11 5 11 12M28 40c0-5 2-9 6-10 4 1 8 4 8 10" /></g></svg>;
    case 'book': return <svg {...s}><g {...P}><path d="M24 12c-5-4-12-4-18-2v28c6-2 13-2 18 2 5-4 12-4 18-2V10c-6-2-13-2-18 2zM24 12v28" /></g></svg>;
    case 'door': return <svg {...s}><g {...P}><path d="M12 42V8h24v34M8 42h32M30 26h.01" /><path d="M36 12l6 3v24l-6 3" /></g></svg>;
    case 'helmet': return <svg {...s}><g {...P}><path d="M10 34c0-11 6-20 14-20s14 9 14 20v6h-8v-9H18v9h-8z" /><path d="M14 13c3-7 17-7 20 0" /><path d="M16 9c4-5 12-5 16 0" /><path d="M18 31h12" /></g></svg>;
    case 'amphora': return <svg {...s}><g {...P}><path d="M19 5h10M21 5v6c-6 3-9 9-9 16 0 8 5 15 12 16 7-1 12-8 12-16 0-7-3-13-9-16V5" /><path d="M21 11c-6 0-7 8-1 9M27 11c6 0 7 8 1 9M16 28h16" /></g></svg>;
    case 'shield': return <svg {...s}><g {...P}><rect x="11" y="5" width="26" height="38" rx="5" /><circle cx="24" cy="24" r="4" /><path d="M24 5v15M24 28v15M11 24h9M28 24h9" /></g></svg>;
    case 'torch': return <svg {...s}><g {...P}><path d="M21 44l1-20h4l1 20M18 24h12" /><path d="M24 4c-6 6-7 11-4 16h8c3-5 2-10-4-16z" /></g></svg>;
    case 'wheel': return <svg {...s}><g {...P}><circle cx="24" cy="24" r="17" /><circle cx="24" cy="24" r="4" />{[0, 45, 90, 135].map((a) => <path key={a} d="M24 7v34" transform={`rotate(${a} 24 24)`} />)}</g></svg>;
    case 'tiles': return <svg {...s}><g {...P}><rect x="6" y="6" width="16" height="16" rx="2" /><rect x="26" y="6" width="16" height="16" rx="2" /><rect x="6" y="26" width="16" height="16" rx="2" /><rect x="26" y="26" width="16" height="16" rx="2" /><path d="M10 14h8M34 10v8M10 34l8-4M30 30l8 8" /></g></svg>;
    case 'numeral': return <svg {...s}><g {...P}><path d="M6 12h14M6 36h14M13 12v24M24 12l6 24 6-24M22 12h4M34 12h6" /></g></svg>;
    case 'tower': return <svg {...s}><g {...P}><path d="M14 42h20M16 42V34h16v8M17 34v-8h14v8M18 26v-8h12v8M19 18v-8h10v8M17 10h14" /></g></svg>;
    default: return null;
  }
}
