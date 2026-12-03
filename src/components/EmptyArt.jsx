/** Small illustration for empty states, in the brand colours. */
export default function EmptyArt({ className = "h-28 w-auto" }) {
  return (
    <svg viewBox="0 0 200 130" className={className} fill="none" aria-hidden="true">
      <ellipse cx="100" cy="116" rx="70" ry="8" fill="#0a0a0a" opacity="0.12" />
      <rect x="38" y="22" width="124" height="84" rx="14" fill="#14110a" stroke="#4a3c18" strokeWidth="2" />
      <path d="M38 62 H162 M92 22 V106" stroke="#3a3012" strokeWidth="8" />
      <path d="M58 94 C 78 94, 76 70, 100 68 S 130 46, 146 40" stroke="#d4af37" strokeWidth="5" strokeLinecap="round" strokeDasharray="1 10" />
      <circle cx="58" cy="94" r="7" fill="#0a0a0a" stroke="#d4af37" strokeWidth="4" />
      <g transform="translate(146 38)">
        <path d="M0 -20 C -11 -20 -17 -12 -17 -4 C -17 8 0 22 0 22 C 0 22 17 8 17 -4 C 17 -12 11 -20 0 -20 Z" fill="#d4af37" stroke="#0a0a0a" strokeWidth="3" />
        <circle cx="0" cy="-5" r="6" fill="#0a0a0a" />
      </g>
    </svg>
  );
}
