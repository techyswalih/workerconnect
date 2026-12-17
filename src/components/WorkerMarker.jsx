import {
  GoogleMap,
  Marker,
  DirectionsRenderer,
  useJsApiLoader,
} from "@react-google-maps/api";

import { useEffect, useState } from "react";
import WorkerMarker from "./WorkerMarker";

const containerStyle = {
  width: "100%",
  height: "500px",
  borderRadius: "15px",
};

function WorkerMap({
  workers,
  customerLocation,
  currentBooking,
  onWorkerClick,
}) {
  const { isLoaded } = useJsApiLoader({
    googleMapsApiKey:
      import.meta.env.VITE_GOOGLE_MAPS_API_KEY,
  });

  const [directions, setDirections] = useState(null);

  useEffect(() => {
    if (
      !window.google ||
      !currentBooking ||
      currentBooking.status !== "accepted" ||
      !currentBooking.workerLat ||
      !currentBooking.workerLng ||
      !customerLocation
    ) {
      return;
    }

    const service =
      new window.google.maps.DirectionsService();

    service.route(
      {
        origin: {
          lat: Number(currentBooking.workerLat),
          lng: Number(currentBooking.workerLng),
        },
        destination: customerLocation,
        travelMode:
          window.google.maps.TravelMode.DRIVING,
      },
      (result, status) => {
        if (
          status ===
          window.google.maps.DirectionsStatus.OK
        ) {
          setDirections(result);
        }
      }
    );
  }, [currentBooking, customerLocation]);

  if (!isLoaded) {
    return <h2>Loading Map...</h2>;
  }

  return (
    <GoogleMap
      mapContainerStyle={containerStyle}
      center={
        customerLocation || {
          lat: 11.2588,
          lng: 75.7804,
        }
      }
      zoom={13}
    >
      {/* Customer */}

      {customerLocation && (
        <Marker
          position={customerLocation}
          icon="http://maps.google.com/mapfiles/ms/icons/blue-dot.png"
        />
      )}

      {/* Nearby Workers */}

      {workers.map((worker) => (
        <WorkerMarker
          key={worker.id}
          worker={worker}
          onClick={onWorkerClick}
        />
      ))}

      {/* Live Worker */}

      {currentBooking &&
        currentBooking.status ===
          "accepted" &&
        currentBooking.workerLat &&
        currentBooking.workerLng && (
          <Marker
            position={{
              lat: Number(
                currentBooking.workerLat
              ),
              lng: Number(
                currentBooking.workerLng
              ),
            }}
            icon={{
              url: "/car.png",
              scaledSize:
                new window.google.maps.Size(
                  50,
                  50
                ),
            }}
          />
        )}

      {/* Blue Route */}

      {directions && (
        <DirectionsRenderer
          directions={directions}
          options={{
            polylineOptions: {
              strokeColor: "#2563eb",
              strokeWeight: 6,
            },
            suppressMarkers: true,
          }}
        />
      )}
    </GoogleMap>
  );
}

export default WorkerMap;