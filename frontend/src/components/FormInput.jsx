import { pretty } from "@/lib/options";

export default function FormInput({ label, name, value, onChange, error, options, type = "text", ...rest }) {
  return (
    <div className="field">
      <label htmlFor={name}>{label}</label>
      {options ? (
        <select id={name} name={name} value={value} onChange={onChange} {...rest}>
          {options.map((o) => (
            <option key={o} value={o}>{pretty(o)}</option>
          ))}
        </select>
      ) : (
        <input id={name} name={name} type={type} value={value} onChange={onChange} {...rest} />
      )}
      {error && <p className="field-error">{error}</p>}
    </div>
  );
}
