import { useMemo } from "react";
import { OverlayViewF } from "@react-google-maps/api";

/** "You are here" dot with a soft pulse. */
export default function CustomerPin({ lat, lng }) {
  const position = useMemo(() => ({ lat, lng }), [lat, lng]);

  return (
    <OverlayViewF
      position={position}
      mapPaneName="overlayLayer"
      zIndex={5}
      getPixelPositionOffset={() => ({ x: -20, y: -20 })}
    >
      <div className="relative grid h-10 w-10 place-items-center" title="You">
        <span className="pulse-ring absolute h-6 w-6 rounded-full bg-lagoon-500/60" />
        <span className="relative h-5 w-5 rounded-full border-[3px] border-white bg-lagoon-600 shadow-lift" />
      </div>
    </OverlayViewF>
  );
}
