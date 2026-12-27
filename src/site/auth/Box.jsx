// One label + one input, used by every form.
export default function Box({ id, label, value, onChange, type = 'text' }) {
  return (
    <div className="auth-field">
      <label htmlFor={id}>{label}</label>
      <div className="auth-control">
        <input id={id} type={type} value={value} onChange={(e) => onChange(e.target.value)} required />
      </div>
    </div>
  );
}