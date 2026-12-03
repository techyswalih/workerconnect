import { useEffect, useMemo, useRef, useState } from "react";
import { GoogleMap, PolylineF, useJsApiLoader } from "@react-google-maps/api";
import { FaCrosshairs } from "react-icons/fa";

import WorkerMarker from "./WorkerMarker";
import CustomerPin from "./CustomerPin";
import LiveCar from "./LiveCar";
import { Spinner } from "./Loader";
import { bearing, calculateDistance } from "../utils/distance";
import { fetchRoute } from "../utils/routing";

const GOOGLE_MAPS_LIBRARIES = ["geometry", "routes"];
const DEFAULT_CENTER = { lat: 11.2588, lng: 75.7804 };
const REROUTE_AFTER_M = 150; // only ask for a new road route after moving this far

// Navy blue map theme.
const MAP_STYLES = [
  { featureType: "poi", stylers: [{ visibility: "off" }] },
  { featureType: "transit", stylers: [{ visibility: "off" }] },
  { elementType: "geometry", stylers: [{ color: "#0b0b0b" }] },
  { featureType: "landscape", elementType: "geometry", stylers: [{ color: "#121212" }] },
  { featureType: "administrative", elementType: "geometry.stroke", stylers: [{ color: "#4a3c18" }] },
  { featureType: "road", elementType: "geometry", stylers: [{ color: "#2a2412" }] },
  { featureType: "road", elementType: "geometry.stroke", stylers: [{ color: "#1a160a" }] },
  { featureType: "road.highway", elementType: "geometry", stylers: [{ color: "#8a6d1f" }] },
  { featureType: "road.highway", elementType: "geometry.stroke", stylers: [{ color: "#4a3c18" }] },
  { featureType: "water", elementType: "geometry", stylers: [{ color: "#000000" }] },
  { elementType: "labels.text.fill", stylers: [{ color: "#d4af37" }] },
  { elementType: "labels.text.stroke", stylers: [{ color: "#000000" }] },
];

// Optional 3D map: set VITE_MAP_3D=true and VITE_GOOGLE_MAP_ID (a vector map ID with tilt on).
const MAP_ID = import.meta.env.VITE_GOOGLE_MAP_ID;
const USE_3D_MAP = import.meta.env.VITE_MAP_3D === "true" && !!MAP_ID;

const MAP_OPTIONS = {
  disableDefaultUI: true,
  zoomControl: true,
  gestureHandling: "greedy",
  clickableIcons: false,
  ...(USE_3D_MAP ? { mapId: MAP_ID, tilt: 45 } : { styles: MAP_STYLES }),
};

const MAP_STYLE_BOX = { width: "100%", height: "100%" };

// Google calls this global when it loads the map but then refuses the key
// (wrong website address, billing off, API not enabled...). It gives no reason.
if (typeof window !== "undefined") {
  window.gm_authFailure = () => {
    window.__mapsAuthFailed = true;
    window.dispatchEvent(new Event("maps-auth-failure"));
  };

  // Google writes the exact reason only to the console. Catch it so we can show it on screen.
  if (!window.__mapsConsolePatched) {
    window.__mapsConsolePatched = true;
    const original = console.error;
    console.error = (...args) => {
      const hit = String(args[0]).match(/Google Maps JavaScript API error: (\w+)/);
      if (hit) {
        window.__mapsErrorCode = hit[1];
        window.dispatchEvent(new Event("maps-auth-failure"));
      }
      original.apply(console, args);
    };
  }
}

const MAP_ERROR_HELP = {
  RefererNotAllowedMapError:
    "This website address isn't allowed on the key. In Google Cloud open Credentials, click your key, and under Website restrictions add the address shown below.",
  ApiNotActivatedMapError:
    "The Maps JavaScript API isn't enabled. In Google Cloud open APIs & Services, then Library, search for Maps JavaScript API and click Enable.",
  BillingNotEnabledMapError:
    "Billing isn't linked to the project. In Google Cloud open Billing and link a billing account.",
  InvalidKeyMapError:
    "The key is wrong. Check VITE_GOOGLE_MAPS_API_KEY in your .env file, then run npm run deploy again.",
  MissingKeyMapError:
    "No key was included in the build. Add VITE_GOOGLE_MAPS_API_KEY to your .env file, then run npm run deploy again.",
  ApiTargetBlockedMapError:
    "The key's API restrictions don't include the Maps JavaScript API. Add it under API restrictions on the key.",
  OverQuotaMapError:
    "The map's usage limit has been reached. Raise the quota in Google Cloud, or wait until it resets.",
  ExpiredKeyMapError: "The key has expired. Create a new one in Google Cloud.",
  ProjectDeniedMapError:
    "Google denied this project. Check that billing is active and the Maps JavaScript API is enabled.",
  RequestDeniedMapError:
    "Google denied the request. Check billing, and that the Maps JavaScript API is enabled for the key.",
};

const finite = (v) => v != null && v !== "" && Number.isFinite(Number(v));

function MapMessage({ children }) {
  return (
    <div className="grid h-full w-full place-items-center bg-lagoon-50 p-6 text-center text-muted">
      {children}
    </div>
  );
}

/**
 * Props
 *  workers          – list of workers to pin
 *  customerLocation – browser GPS of the customer
 *  booking          – the customer's ACTIVE booking (pending/accepted) or null
 *  selectedWorkerId – highlights one pin
 *  onWorkerClick    – (worker) => void
 *  onRouteInfo      – ({ distanceKm, durationMin, source } | null) => void
 *  onBrowseRoute    – ({ workerId, distanceKm, durationMin } | null) => void
 *                     road route from the customer to the worker picked on the map
 */
function WorkerMap({
  workers,
  customerLocation,
  booking = null,
  selectedWorkerId = null,
  onWorkerClick,
  onRouteInfo,
  onBrowseRoute,
}) {
  const { isLoaded, loadError } = useJsApiLoader({
    googleMapsApiKey: import.meta.env.VITE_GOOGLE_MAPS_API_KEY,
    libraries: GOOGLE_MAPS_LIBRARIES,
  });

  const [map, setMap] = useState(null);
  const [initialCenter] = useState(customerLocation || DEFAULT_CENTER);
  const [route, setRoute] = useState(null);
  const [heading, setHeading] = useState(null);
  const [mapError, setMapError] = useState(() =>
    window.__mapsAuthFailed || window.__mapsErrorCode ? { code: window.__mapsErrorCode } : null
  );

  useEffect(() => {
    const onFail = () => setMapError({ code: window.__mapsErrorCode });
    window.addEventListener("maps-auth-failure", onFail);
    return () => window.removeEventListener("maps-auth-failure", onFail);
  }, []);

  const prevWorkerPos = useRef(null);
  const lastRouteFrom = useRef(null);
  const lastRouteTo = useRef(null);
  const routeRequest = useRef(0);
  const lastBookingId = useRef(null);
  const fittedKey = useRef("");
  const onRouteInfoRef = useRef(onRouteInfo);

  useEffect(() => {
    onRouteInfoRef.current = onRouteInfo;
  }, [onRouteInfo]);

  const isAccepted = booking?.status === "accepted";

  /* ---------- positions (memoised so effects only fire on real changes) ---------- */

  const wLat = isAccepted && finite(booking.workerLat) ? Number(booking.workerLat) : null;
  const wLng = isAccepted && finite(booking.workerLng) ? Number(booking.workerLng) : null;
  const workerPos = useMemo(
    () => (wLat != null && wLng != null ? { lat: wLat, lng: wLng } : null),
    [wLat, wLng]
  );

  // Where the worker is heading: the position saved on the booking, GPS as fallback.
  const dLat = booking && finite(booking.customerLat) ? Number(booking.customerLat) : customerLocation?.lat ?? null;
  const dLng = booking && finite(booking.customerLng) ? Number(booking.customerLng) : customerLocation?.lng ?? null;
  const destination = useMemo(
    () => (dLat != null && dLng != null ? { lat: dLat, lng: dLng } : null),
    [dLat, dLng]
  );

  const customerPin = booking ? destination : customerLocation;

  /* ---------- car heading from consecutive GPS points ---------- */

  useEffect(() => {
    if (!workerPos) {
      prevWorkerPos.current = null;
      return;
    }
    const prev = prevWorkerPos.current;
    if (prev && calculateDistance(prev.lat, prev.lng, workerPos.lat, workerPos.lng) * 1000 > 3) {
      setHeading(bearing(prev, workerPos));
    }
    prevWorkerPos.current = workerPos;
  }, [workerPos]);

  const carHeading =
    heading ?? (workerPos && destination ? bearing(workerPos, destination) : 0);

  /* ---------- road route (re-requested only after real movement) ---------- */

  const bookingId = booking?.id ?? null;

  useEffect(() => {
    // A different booking always starts from a clean slate.
    if (lastBookingId.current !== bookingId) {
      lastBookingId.current = bookingId;
      lastRouteFrom.current = null;
      lastRouteTo.current = null;
    }

    if (!isLoaded || !workerPos || !destination) {
      lastRouteFrom.current = null;
      lastRouteTo.current = null;
      routeRequest.current += 1; // cancels any request still in flight
      onRouteInfoRef.current?.(null);
      return;
    }

    const movedM = lastRouteFrom.current
      ? calculateDistance(
          lastRouteFrom.current.lat,
          lastRouteFrom.current.lng,
          workerPos.lat,
          workerPos.lng
        ) * 1000
      : Infinity;
    const sameDestination =
      lastRouteTo.current &&
      lastRouteTo.current.lat === destination.lat &&
      lastRouteTo.current.lng === destination.lng;

    if (sameDestination && movedM < REROUTE_AFTER_M) return;

    lastRouteFrom.current = workerPos;
    lastRouteTo.current = destination;
    const requestId = ++routeRequest.current;

    fetchRoute(workerPos, destination).catch(() => null).then((result) => {
      if (requestId !== routeRequest.current) return; // a newer request replaced this one
      setRoute(result ? { ...result, bookingId } : null);
      onRouteInfoRef.current?.(
        result
          ? { distanceKm: result.distanceKm, durationMin: result.durationMin, source: result.source }
          : null
      );
    });
  }, [isLoaded, bookingId, workerPos, destination]);

  // Only show a route that belongs to the current booking and a live worker position.
  const shownRoute = route && route.bookingId === bookingId && workerPos ? route : null;

  /* ---------- browsing: road route from the customer to the selected worker ---------- */

  const [browseRoute, setBrowseRoute] = useState(null);
  const onBrowseRouteRef = useRef(onBrowseRoute);
  useEffect(() => {
    onBrowseRouteRef.current = onBrowseRoute;
  }, [onBrowseRoute]);

  const pickedWorker = !booking && selectedWorkerId ? workers.find((w) => w.id === selectedWorkerId) : null;
  const pLat = pickedWorker && finite(pickedWorker.lat) ? Number(pickedWorker.lat) : null;
  const pLng = pickedWorker && finite(pickedWorker.lng) ? Number(pickedWorker.lng) : null;
  const cLat = customerLocation?.lat ?? null;
  const cLng = customerLocation?.lng ?? null;
  const pickedId = pickedWorker?.id ?? null;
  const lastBrowseFrom = useRef(null);

  useEffect(() => {
    if (!isLoaded || !pickedId || pLat == null || pLng == null || cLat == null || cLng == null) {
      lastBrowseFrom.current = null;
      setBrowseRoute(null);
      onBrowseRouteRef.current?.(null);
      return;
    }
    const prev = lastBrowseFrom.current;
    if (prev && prev.id === pickedId && calculateDistance(prev.lat, prev.lng, pLat, pLng) * 1000 < REROUTE_AFTER_M) return;
    lastBrowseFrom.current = { id: pickedId, lat: pLat, lng: pLng };

    let stale = false;
    fetchRoute({ lat: pLat, lng: pLng }, { lat: cLat, lng: cLng })
      .catch(() => null)
      .then((r) => {
        if (stale) return;
        setBrowseRoute(r ? { ...r, workerId: pickedId } : null);
        onBrowseRouteRef.current?.(
          r ? { workerId: pickedId, distanceKm: r.distanceKm, durationMin: r.durationMin } : null
        );
      });
    return () => {
      stale = true;
    };
  }, [isLoaded, pickedId, pLat, pLng, cLat, cLng]);

  const shownBrowseRoute = browseRoute && browseRoute.workerId === pickedId && !booking ? browseRoute : null;

  /* ---------- camera ---------- */

  const fitPoints = (points, padding = 70) => {
    if (!map || points.length === 0) return;
    if (points.length === 1) {
      map.panTo(points[0]);
      map.setZoom(15);
      return;
    }
    const bounds = new window.google.maps.LatLngBounds();
    points.forEach((p) => bounds.extend(p));
    map.fitBounds(bounds, padding);
  };

  const overviewPoints = () => {
    if (booking && customerPin) {
      return workerPos ? [workerPos, customerPin] : [customerPin];
    }
    const nearest = customerLocation
      ? [...workers]
          .sort(
            (a, b) =>
              calculateDistance(customerLocation.lat, customerLocation.lng, Number(a.lat), Number(a.lng)) -
              calculateDistance(customerLocation.lat, customerLocation.lng, Number(b.lat), Number(b.lng))
          )
          .slice(0, 6)
      : workers.slice(0, 12);
    return [
      ...(customerLocation ? [customerLocation] : []),
      ...nearest.map((w) => ({ lat: Number(w.lat), lng: Number(w.lng) })),
    ];
  };

  // Fit once per meaningful situation – never fight the user's panning.
  useEffect(() => {
    if (!map) return;
    const key = booking
      ? `booking-${booking.id}-${workerPos ? "live" : "wait"}`
      : `browse-${workers.length}-${customerLocation ? "gps" : "nogps"}`;
    if (fittedKey.current === key) return;
    fittedKey.current = key;
    fitPoints(overviewPoints());
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [map, booking?.id, !!workerPos, workers.length, !!customerLocation]);

  // Pan to a worker when they're picked from the list.
  useEffect(() => {
    if (!map || !selectedWorkerId) return;
    const w = workers.find((x) => x.id === selectedWorkerId);
    if (w) map.panTo({ lat: Number(w.lat), lng: Number(w.lng) });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [map, selectedWorkerId]);

  /* ---------- render ---------- */

  if (!import.meta.env.VITE_GOOGLE_MAPS_API_KEY) {
    return (
      <MapMessage>
        <p className="max-w-xs">
          Add <code className="font-bold">VITE_GOOGLE_MAPS_API_KEY</code> to your <code>.env</code> file and restart the dev server to show the map.
        </p>
      </MapMessage>
    );
  }

  if (loadError || mapError) {
    const code = mapError?.code;
    return (
      <MapMessage>
        <div className="max-w-md space-y-3 text-left">
          <p className="font-display text-xl font-bold text-ink">
            {mapError ? "Google refused the map" : "The map couldn't load"}
          </p>
          {code && (
            <p className="text-sm">
              Google's reason: <code className="rounded bg-white px-1.5 py-0.5 font-bold text-bad">{code}</code>
            </p>
          )}
          <p className="text-sm">
            {MAP_ERROR_HELP[code] ||
              "Check the key's website restrictions, that the Maps JavaScript API is enabled, and that billing is on."}
          </p>
          <p className="text-sm">
            Address to allow: <code className="font-bold text-ink">{window.location.origin}/*</code>
          </p>
          <p className="text-xs">
            Booking and live tracking still work. The Live view card on the left keeps updating without the map.
            If it only fails on some reloads, a recent Google change may still be spreading. Wait 10 minutes.
          </p>
          <button onClick={() => window.location.reload()} className="btn btn-primary btn-sm">
            Try again
          </button>
        </div>
      </MapMessage>
    );
  }

  if (!isLoaded) {
    return (
      <MapMessage>
        <span className="flex items-center gap-2 font-semibold text-lagoon-700">
          <Spinner /> Loading map…
        </span>
      </MapMessage>
    );
  }

  return (
    <div className="relative h-full w-full">
      <GoogleMap
        mapContainerStyle={MAP_STYLE_BOX}
        center={initialCenter}
        zoom={13}
        onLoad={(m) => {
          m.setOptions({
            zoomControlOptions: { position: window.google.maps.ControlPosition.RIGHT_CENTER },
          });
          setMap(m);
        }}
        onUnmount={() => setMap(null)}
        options={MAP_OPTIONS}
      >
        {customerPin && <CustomerPin lat={customerPin.lat} lng={customerPin.lng} />}

        {workers
          .filter((w) => !(isAccepted && w.id === booking.workerId))
          .map((worker) => (
            <WorkerMarker
              key={worker.id}
              worker={worker}
              selected={worker.id === selectedWorkerId}
              onClick={onWorkerClick}
            />
          ))}

        {/* Road route, drawn with a white casing so it reads on any street */}
        {(shownRoute || shownBrowseRoute)?.path && (
          <>
            <PolylineF
              path={(shownRoute || shownBrowseRoute).path}
              options={{ strokeColor: "#ffffff", strokeOpacity: 1, strokeWeight: 11, zIndex: 20, clickable: false }}
            />
            <PolylineF
              path={(shownRoute || shownBrowseRoute).path}
              options={{ strokeColor: "#6d87d0", strokeOpacity: 1, strokeWeight: 6, zIndex: 21, clickable: false }}
            />
          </>
        )}

        {/* No road route available: dashed straight line so the link is still visible */}
        {!shownRoute && workerPos && destination && (
          <PolylineF
            path={[workerPos, destination]}
            options={{
              strokeOpacity: 0,
              clickable: false,
              zIndex: 20,
              icons: [
                {
                  icon: { path: "M 0,-1 0,1", strokeOpacity: 1, strokeColor: "#6d87d0", scale: 3 },
                  offset: "0",
                  repeat: "14px",
                },
              ],
            }}
          />
        )}

        {workerPos && (
          <LiveCar
            target={workerPos}
            heading={carHeading}
            title={`${booking.workerName} – live location`}
          />
        )}
      </GoogleMap>

      <button
        type="button"
        onClick={() => fitPoints(overviewPoints())}
        className="btn btn-sm btn-outline absolute right-3 top-3 shadow-lift"
        aria-label="Recenter map"
      >
        <FaCrosshairs aria-hidden="true" /> Recenter
      </button>
    </div>
  );
}

export default WorkerMap;
