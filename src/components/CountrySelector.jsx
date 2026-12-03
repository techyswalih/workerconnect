import { FaGlobeAsia } from "react-icons/fa";
import { useAuth } from "../context/AuthContext";
import { COUNTRIES } from "../utils/countries";

export default function CountrySelector({ compact = false, value, onChange, label = "" }) {
  const { countryCode, setCountryCode } = useAuth();
  const activeCode = value ?? countryCode;
  const handleChange = (e) => {
    const code = e.target.value;
    if (onChange) onChange(code);
    else setCountryCode(code);
  };

  if (compact) {
    return (
      <div className="inline-flex items-center gap-1.5 rounded-lg border border-line bg-paper px-2.5 py-1.5 text-xs font-bold">
        <FaGlobeAsia className="text-gold-400" aria-hidden="true" />
        <select
          aria-label="Select country and currency"
          value={activeCode}
          onChange={handleChange}
          className="cursor-pointer bg-transparent font-bold text-ink focus:outline-none"
        >
          {COUNTRIES.map((c) => (
            <option key={c.code} value={c.code} className="bg-[#15181e] text-white">
              {c.flag} {c.code} ({c.currency})
            </option>
          ))}
        </select>
      </div>
    );
  }

  return (
    <div>
      {label && <label className="mb-1.5 block text-sm font-semibold">{label}</label>}
      <div className="relative">
        <FaGlobeAsia aria-hidden="true" className="pointer-events-none absolute left-3.5 top-[1.05rem] text-muted" />
        <select
          aria-label={label || "Select country"}
          value={activeCode}
          onChange={handleChange}
          className="field pl-10"
        >
          {COUNTRIES.map((c) => (
            <option key={c.code} value={c.code}>
              {c.flag} {c.name} — {c.currency} ({c.symbol}) · {c.tzShort}
            </option>
          ))}
        </select>
      </div>
    </div>
  );
}
