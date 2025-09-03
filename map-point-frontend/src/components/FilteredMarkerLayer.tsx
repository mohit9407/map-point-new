import { useEffect, useState } from "react";
import { Marker, Popup, useMap } from "react-leaflet";

type Location = {
  clientId: string;
  latitude: number;
  longitude: number;
  timestamp: number;
};

const FilteredMarkerLayer = ({
  locations,
  socketId,
  myIcon,
}: {
  locations: Location[];
  socketId: string;
  myLocation: { lat: number; lng: number };
  myIcon: (user: Location) => void;
}) => {
  const map = useMap();
  const [filtered, setFiltered] = useState<Location[]>([]);

  useEffect(() => {
    const update = () => {
      const bounds = map.getBounds();
      setFiltered(
        locations.filter((loc) =>
          bounds.contains([loc.latitude, loc.longitude])
        )
      );
    };

    update();
    map.on("moveend", update);
    map.on("zoomend", update);

    return () => {
      map.off("moveend", update);
      map.off("zoomend", update);
    };
  }, [locations, map]);

  return (
    <>
      {filtered.map((loc) => {
        return (
          <Marker
            key={loc.clientId}
            position={[loc.latitude, loc.longitude]}
            icon={myIcon(loc)}
          >
            <Popup>
              {loc.clientId === socketId ? "📍 You" : "👤 User"}
              <br />
              {new Date(loc.timestamp).toLocaleTimeString()}
            </Popup>
          </Marker>
        );
      })}
    </>
  );
};

export default FilteredMarkerLayer;
