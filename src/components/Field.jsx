import { useId, useState } from "react";
import { FaEye, FaEyeSlash } from "react-icons/fa";

/** Labelled input with optional leading icon, hint and show/hide for passwords. */
export default function Field({
  label,
  icon: Icon,
  hint,
  error,
  as: Tag = "input",
  type = "text",
  className = "",
  ...props
}) {
  const id = useId();
  const [shown, setShown] = useState(false);
  const isPassword = type === "password";

  return (
    <div className={className}>
      <label htmlFor={id} className="mb-1.5 block text-sm font-semibold text-ink">
        {label}
      </label>

      <div className="relative">
        {Icon && (
          <Icon
            aria-hidden="true"
            className="pointer-events-none absolute left-3.5 top-[1.05rem] text-muted"
          />
        )}

        <Tag
          id={id}
          type={Tag === "input" ? (isPassword && shown ? "text" : type) : undefined}
          aria-invalid={error ? true : undefined}
          aria-describedby={error || hint ? `${id}-note` : undefined}
          className={`field ${Icon ? "pl-10" : ""} ${isPassword ? "pr-11" : ""}`}
          {...props}
        />

        {isPassword && (
          <button
            type="button"
            onClick={() => setShown((v) => !v)}
            aria-label={shown ? "Hide password" : "Show password"}
            className="absolute right-2 top-2 grid h-9 w-9 place-items-center rounded-lg text-muted hover:bg-lagoon-50"
          >
            {shown ? <FaEyeSlash /> : <FaEye />}
          </button>
        )}
      </div>

      {error ? (
        <p id={`${id}-note`} role="alert" className="rise mt-1.5 text-xs font-semibold text-bad" style={{ "--d": "0ms" }}>
          {error}
        </p>
      ) : (
        hint && (
          <p id={`${id}-note`} className="mt-1.5 text-xs text-muted">
            {hint}
          </p>
        )
      )}
    </div>
  );
}
