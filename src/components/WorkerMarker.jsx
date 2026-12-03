import { useMemo } from "react";
import { OverlayViewF } from "@react-google-maps/api";

import { getTrade } from "../utils/professions";

/**
 * Trade-coloured pin. The wrapper has a fixed size so the map can anchor it
 * correctly; the "selected" state only scales the inner element.
 */
function WorkerMarker({ worker, selected = false, onClick }) {
  const position = useMemo(
    () => ({ lat: Number(worker.lat), lng: Number(worker.lng) }),
    [worker.lat, worker.lng]
  );
  const trade = getTrade(worker.profession);
  const Icon = trade.icon;

  return (
    <OverlayViewF
      position={position}
      mapPaneName="overlayMouseTarget"
      zIndex={selected ? 50 : 10}
      getPixelPositionOffset={() => ({ x: -22, y: -54 })}
    >
      <button
        type="button"
        onClick={() => onClick?.(worker)}
        aria-label={`${worker.name}, ${worker.profession}`}
        title={`${worker.name} · ${worker.profession}`}
        className="relative block h-[54px] w-11 cursor-pointer"
      >
        <span
          className="absolute inset-x-0 bottom-0 flex flex-col items-center transition-transform duration-150"
          style={{
            transform: selected ? "scale(1.25)" : "scale(1)",
            transformOrigin: "50% 100%",
          }}
        >
          <span
            className="tile3d grid h-10 w-10 place-items-center rounded-full border-[3px] border-white text-base"
            style={{ background: trade.color, color: trade.onColor }}
          >
            <Icon aria-hidden="true" />
          </span>
          <span
            aria-hidden="true"
            className="-mt-[3px] h-0 w-0 border-x-[7px] border-t-[9px] border-x-transparent"
            style={{ borderTopColor: "#fff" }}
          />
        </span>
        <span aria-hidden="true" className="absolute -bottom-0.5 left-1/2 h-2 w-6 -translate-x-1/2 rounded-full bg-ink/35 blur-[2px]" />
      </button>
    </OverlayViewF>
  );
}

export default WorkerMarker;
