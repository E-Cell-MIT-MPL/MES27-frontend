/* Greek-key (meander) border strip, drawn in the current ink colour. */
export default function Meander({ className = '' }) {
  return <div className={`meander ${className}`} aria-hidden="true" />;
}

/* Ionic column silhouette used to frame the hero like a stage. */
export function IonicColumn({ className = '' }) {
  return (
    <svg className={className} viewBox="0 0 120 640" preserveAspectRatio="xMidYMax meet" aria-hidden="true">
      <g fill="currentColor">
        <rect x="2" y="0" width="116" height="16" rx="2" />
        <circle cx="20" cy="36" r="18" />
        <circle cx="100" cy="36" r="18" />
        <rect x="18" y="18" width="84" height="22" rx="4" />
        <rect x="24" y="42" width="72" height="10" rx="3" />
        <rect x="28" y="54" width="64" height="540" />
        <rect x="20" y="596" width="80" height="14" rx="4" />
        <rect x="10" y="612" width="100" height="28" rx="3" />
      </g>
      <g stroke="rgba(245,240,225,.35)" strokeWidth="3">
        {[38, 50, 60, 70, 82].map((x) => <line key={x} x1={x} y1="62" x2={x} y2="588" />)}
      </g>
      <g fill="none" stroke="rgba(245,240,225,.45)" strokeWidth="3">
        <circle cx="20" cy="36" r="9" /><circle cx="100" cy="36" r="9" />
      </g>
    </svg>
  );
}
