import { getTrade } from "../utils/professions";

export default function Avatar({ name = "", photo, profession, size = 48 }) {
  const trade = getTrade(profession);
  const initials =
    name
      .split(" ")
      .filter(Boolean)
      .slice(0, 2)
      .map((w) => w[0])
      .join("")
      .toUpperCase() || "?";

  if (photo) {
    return (
      <img
        src={photo}
        alt=""
        width={size}
        height={size}
        className="shrink-0 rounded-full object-cover"
        style={{ width: size, height: size }}
      />
    );
  }

  return (
    <div
      aria-hidden="true"
      className="grid shrink-0 place-items-center rounded-full font-display font-bold"
      style={{
        width: size,
        height: size,
        background: trade.color,
        color: trade.onColor,
        fontSize: size * 0.38,
      }}
    >
      {initials}
    </div>
  );
}
