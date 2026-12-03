/**
 * Road route between two points.
 *
 * 1. Routes API (REST)         – current Google service, must be enabled on the project
 * 2. DirectionsService (JS)    – legacy, only works on projects that already had it enabled
 * 3. OSRM (OpenStreetMap roads) – needs no Google setup, so the line still follows real roads
 * 4. null                      – caller draws a straight dashed line instead
 */
export async function fetchRoute(origin, destination) {
  const g = window.google?.maps;
  if (!g) return null;

  // ---- 1) Routes API -------------------------------------------------
  try {
    const res = await fetch(
      "https://routes.googleapis.com/directions/v2:computeRoutes",
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "X-Goog-Api-Key": import.meta.env.VITE_GOOGLE_MAPS_API_KEY,
          "X-Goog-FieldMask":
            "routes.duration,routes.distanceMeters,routes.polyline.encodedPolyline",
        },
        body: JSON.stringify({
          origin: {
            location: { latLng: { latitude: origin.lat, longitude: origin.lng } },
          },
          destination: {
            location: {
              latLng: { latitude: destination.lat, longitude: destination.lng },
            },
          },
          travelMode: "DRIVE",
        }),
      }
    );

    if (!res.ok) throw new Error(`Routes API responded ${res.status}`);

    const route = (await res.json()).routes?.[0];
    const encoded = route?.polyline?.encodedPolyline;
    if (!encoded) throw new Error("Routes API returned no route");

    const path = g.geometry.encoding
      .decodePath(encoded)
      .map((p) => ({ lat: p.lat(), lng: p.lng() }));

    return {
      path,
      distanceKm: (route.distanceMeters || 0) / 1000,
      durationMin: Math.max(1, Math.round(parseInt(route.duration, 10) / 60)),
      source: "routes-api",
    };
  } catch (err) {
    console.warn("[route] Routes API failed, trying legacy Directions:", err.message);
  }

  // ---- 2) Legacy DirectionsService ----------------------------------
  try {
    const result = await new g.DirectionsService().route({
      origin,
      destination,
      travelMode: g.TravelMode.DRIVING,
    });
    const r = result.routes?.[0];
    const leg = r?.legs?.[0];
    if (!r || !leg) throw new Error("no route");

    return {
      path: r.overview_path.map((p) => ({ lat: p.lat(), lng: p.lng() })),
      distanceKm: leg.distance.value / 1000,
      durationMin: Math.max(1, Math.round(leg.duration.value / 60)),
      source: "directions-service",
    };
  } catch (err) {
    console.warn("[route] Legacy Directions failed:", err?.code || err?.message || err);
  }

  // ---- 3) OSRM: real road geometry without any Google API ------------
  try {
    const url =
      `https://router.project-osrm.org/route/v1/driving/` +
      `${origin.lng},${origin.lat};${destination.lng},${destination.lat}` +
      `?overview=full&geometries=geojson`;
    const res = await fetch(url);
    if (!res.ok) throw new Error(`OSRM responded ${res.status}`);
    const r = (await res.json()).routes?.[0];
    if (!r?.geometry?.coordinates?.length) throw new Error("no route");

    return {
      path: r.geometry.coordinates.map(([lng, lat]) => ({ lat, lng })),
      distanceKm: r.distance / 1000,
      durationMin: Math.max(1, Math.round(r.duration / 60)),
      source: "osrm",
    };
  } catch (err) {
    console.warn("[route] OSRM failed:", err?.message || err);
  }

  return null;
}
