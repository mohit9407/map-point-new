import React, { useCallback } from "react";
import { MapContainer, TileLayer, useMapEvents } from "react-leaflet";
import L from "leaflet";
import "leaflet/dist/leaflet.css";
import FilteredMarkerLayer from "./FilteredMarkerLayer";

type Location = {
  clientId: string;
  latitude: number;
  longitude: number;
  timestamp: number;
  name?: string;
  role?: string;
};

const MapEventsHandler = ({
  onBoundsChange,
}: {
  onBoundsChange: (bounds: L.LatLngBounds) => void;
}) => {
  useMapEvents({
    moveend: (event) => {
      const map = event.target;
      const bounds = map.getBounds();
      onBoundsChange(bounds);
    },
    zoomend: (event) => {
      const map = event.target;
      const bounds = map.getBounds();
      onBoundsChange(bounds);
    },
  });
  return null;
};

const MapWrapper = ({
  myLocation,
  socketId,
  allLocations,
  getIcon,
  onBoundsChange,
  mapRef,
}: {
  myLocation: { lat: number; lng: number };
  socketId: string;
  allLocations: Location[];
  getIcon: any;
  onBoundsChange: (bounds: L.LatLngBounds) => void;
  mapRef: React.RefObject<L.Map | null>;
}) => {
  const handleMapLoad = useCallback(() => {
    const mapInstance = mapRef.current;
    if (mapInstance) {
      onBoundsChange(mapInstance.getBounds());
    }
  }, []);

  return (
    <MapContainer
      center={[myLocation.lat, myLocation.lng]}
      zoom={14}
       style={{ flex: 1, height: "100%", width: "100%" }} 
      whenReady={handleMapLoad}
      ref={mapRef}
    >
      <TileLayer
        url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
        attribution="&copy; OpenStreetMap contributors"
      />

      <MapEventsHandler onBoundsChange={onBoundsChange} />

      <FilteredMarkerLayer
        locations={allLocations}
        socketId={socketId}
        myLocation={myLocation}
        myIcon={getIcon}
      />
    </MapContainer>
  );
};

export default MapWrapper;
