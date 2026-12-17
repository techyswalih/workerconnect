import { useEffect, useState } from "react";
import { createPortal } from "react-dom";
import { FaBolt } from "react-icons/fa";

import { Cube3D } from "./Objects3D";
import { playChime } from "../utils/alerts";

const COLORS = ["#c4b5fd", "#faf9ff", "#7c6af0", "#e6c36a", "#8cebb8"];

const makeBits = () =>
  Array.from({ length: 60 }, (_, i) => ({
    "--x": `${(Math.random() - 0.5) * 90}vw`,
    "--y": `${-Math.random() * 45}vh`,
    "--r": `${360 + Math.random() * 720}deg`,
    "--dl": `${Math.random() * 0.25}s`,
    background: COLORS[i % COLORS.length],
  }));

/** Full-screen "You're online!" moment with 3D confetti. Closes itself. */
export default function OnlineCelebration({ onClose }) {
  const [bits] = useState(makeBits);

  useEffect(() => {
    playChime([523, 659, 784, 1047]);
    navigator.vibrate?.([60, 40, 120]);
    const timer = setTimeout(onClose, 4000);
    const onKey = (e) => e.key === "Escape" && onClose();
    window.addEventListener("keydown", onKey);
    return () => {
      clearTimeout(timer);
      window.removeEventListener("keydown", onKey);
    };
  }, [onClose]);

  return createPortal(
    <div className="party" onClick={onClose}>
      {bits.map((style, i) => <span key={i} className="confetti" style={style} aria-hidden="true" />)}
      <div className="party-card slab" role="status">
        <div className="mb-6 flex items-center justify-center gap-6" aria-hidden="true">
          <Cube3D size={30} duration={4} />
          <div className="coin3d" style={{ "--s": "76px" }}><FaBolt /></div>
          <Cube3D size={30} duration={5} violet />
        </div>
        <h2 className="text-3xl font-extrabold">You're online!</h2>
        <p className="mt-2 text-on-surface-variant">Customers can now find you and send booking requests.</p>
        <button type="button" className="btn btn-primary mt-5 w-full" onClick={onClose}>Let's go</button>
      </div>
    </div>,
    document.body
  );
}
