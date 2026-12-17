import { useEffect, useMemo, useRef, useState } from "react";
import { MarkerF } from "@react-google-maps/api";

// Top-down car outline, nose pointing "up" (north) when rotation is 0.
const CAR_PATH =
  "M 0,-11 L 6,-3 L 6,9 Q 6,11 4,11 L -4,11 Q -6,11 -6,9 L -6,-3 Z";

const GLIDE_MS = 2500; // location updates arrive every ~3s: glide between them

/**
 * The worker's live position. Lives in its own component so the 60fps
 * animation only re-renders this marker, never the whole map.
 */
export default function LiveCar({ target, heading, title }) {
  const [pos, setPos] = useState(target);
  const current = useRef(target);
  const frame = useRef(0);

  useEffect(() => {
    const from = current.current;
    const start = performance.now();

    const tick = (now) => {
      const t = Math.min((now - start) / GLIDE_MS, 1);
      const next = {
        lat: from.lat + (target.lat - from.lat) * t,
        lng: from.lng + (target.lng - from.lng) * t,
      };
      current.current = next;
      setPos(next);
      if (t < 1) frame.current = requestAnimationFrame(tick);
    };

    frame.current = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame.current);
  }, [target]);

  const g = window.google?.maps;

  const carIcon = useMemo(
    () => ({
      path: CAR_PATH,
      fillColor: "#00F0FF",
      fillOpacity: 1,
      strokeColor: "#050A18",
      strokeWeight: 2,
      scale: 1.7,
      rotation: heading,
    }),
    [heading]
  );

  const haloIcon = useMemo(
    () =>
      g?.SymbolPath
        ? {
            path: g.SymbolPath.CIRCLE,
            fillColor: "#00F0FF",
            fillOpacity: 0.28,
            strokeWeight: 0,
            scale: 22,
          }
        : null,
    [g]
  );

  return (
    <>
      {haloIcon && <MarkerF position={pos} icon={haloIcon} zIndex={998} clickable={false} />}
      <MarkerF position={pos} icon={carIcon} zIndex={999} title={title} />
    </>
  );
}
