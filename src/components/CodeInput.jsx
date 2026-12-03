import { useEffect, useRef } from "react";

import { CODE_LENGTH, cleanCode } from "../utils/codes";

/** One big six-digit box. Digits only, number keypad on phones, one-time-code autofill friendly. */
export default function CodeInput({ value, onChange, onComplete, disabled, invalid, label, autoFocus = true }) {
  const ref = useRef(null);

  useEffect(() => {
    if (autoFocus) ref.current?.focus();
  }, [autoFocus]);

  return (
    <div>
      <label htmlFor="otp-input" className="mb-2 block text-center text-sm font-bold text-muted">
        {label}
      </label>
      <input
        ref={ref}
        id="otp-input"
        type="text"
        inputMode="numeric"
        autoComplete="one-time-code"
        pattern="[0-9]*"
        maxLength={CODE_LENGTH + 1}
        value={value}
        disabled={disabled}
        aria-invalid={invalid ? "true" : undefined}
        placeholder="——————"
        onChange={(e) => {
          const next = cleanCode(e.target.value);
          onChange(next);
          if (next.length === CODE_LENGTH) onComplete?.(next);
        }}
        className={`field h-16 text-center font-display text-4xl font-extrabold tabular-nums tracking-[0.35em] placeholder:tracking-[0.2em] ${
          invalid ? "animate-[shake_0.35s]" : ""
        }`}
      />
    </div>
  );
}
