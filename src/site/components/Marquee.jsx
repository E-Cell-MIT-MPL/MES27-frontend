export default function Marquee({ items, tone = '' }) {
  const row = [...items, ...items, ...items, ...items];
  return (
    <div className={`marquee ${tone}`} aria-hidden="true">
      <div className="marquee-track">
        {row.map((t, i) => <span key={i}>{t}<i>✦</i></span>)}
      </div>
    </div>
  );
}
