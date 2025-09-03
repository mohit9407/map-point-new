import { useCallback, useEffect, useRef, useState } from "react";
import { io, Socket } from "socket.io-client";
import L from "leaflet";
import MapWrapper from "../components/MapWrapper";
import Sidebar from "../components/Sidebar";

// 🔹 Socket server
const SOCKET_URL = import.meta.env.VITE_BASE_API_URL;

type Location = {
  clientId: string;
  latitude: number;
  longitude: number;
  timestamp: number;
  role?: "client" | "provider" | "admin";
  name?: string;
  status?: string;
  email? : string
};

// 🔹 Custom Icons
const clientIcon = new L.Icon({
  iconUrl: "https://cdn-icons-png.flaticon.com/512/1077/1077012.png",
  iconSize: [32, 32],
  iconAnchor: [16, 32],
});

const providerIcon = new L.Icon({
  iconUrl: "https://cdn-icons-png.flaticon.com/512/3097/3097144.png",
  iconSize: [32, 32],
  iconAnchor: [16, 32],
});

export default function MapPage() {
  const [role, setRole] = useState<"client" | "provider" | null>(null);
  const [locations, setLocations] = useState<Location[]>([]);
  const [myLocation, setMyLocation] = useState<{ lat: number; lng: number } | null>(null);
  const [socketId, setSocketId] = useState<string>("");
  const [isOnline, setIsOnline] = useState<boolean>(false);
  const [isAllProvider, SetIsAllProvider] = useState<boolean>(false);
  const watcherId = useRef<number | null>(null);
  const [userId, setUserId] = useState<string | null>(null);
  const [mapBounds, setMapBounds] = useState<L.LatLngBounds | null>(null);

  const mapRef = useRef<L.Map | null>(null);

  const storedUser = JSON.parse(localStorage.getItem("user") || "{}");

  const socket = useRef<Socket>(
    io(SOCKET_URL, {
      autoConnect: false,
      auth: {
        token: storedUser?.access_token || null,
      },
    })
  ).current;

  useEffect(() => {
    if (storedUser) {
      setRole(storedUser?.user?.roles);
    }
    if (storedUser?.user?.id) {
      setUserId(storedUser.user.id);
    }
  }, []);

  useEffect(() => {
    if (isOnline) {
      socket.connect();
    }
    else if (role === "client") {
      socket.connect();
    }
    else {
      socket.disconnect();
    }
    return () => socket.disconnect();
  }, [isOnline, role]);

  useEffect(() => {
    const handleConnect = () => setSocketId(socket?.id ?? "");
    socket.on("connect", handleConnect);
    return () => {
      socket.off("connect", handleConnect);
    };
  }, []);

  const handleFetchProviders = () => {
    SetIsAllProvider(true)
  };

  useEffect(() => {
    if (role === "client") {
      if ("geolocation" in navigator) {
        watcherId.current = navigator.geolocation.watchPosition(
          (pos) => {
            const { latitude, longitude } = pos.coords;
            setMyLocation({ lat: latitude, lng: longitude });

            setLocations((prev) => {
              const providersOnly = prev.filter((u) => u.role === "provider");
              return [
                {
                  clientId: userId || socketId,
                  latitude,
                  longitude,
                  timestamp: Date.now(),
                  role: "client",
                },
                ...providersOnly,
              ];
            });
          },
          (err) => console.error("❌ Geolocation error:", err),
          { enableHighAccuracy: true, maximumAge: 1000 }
        );
      }
    }

    if (role === "provider") {
      if ("geolocation" in navigator) {
        watcherId.current = navigator.geolocation.watchPosition(
          (pos) => {
            const { latitude, longitude } = pos.coords;
            setMyLocation({ lat: latitude, lng: longitude });

            setLocations((prev) => {
              const updated = prev.filter((u) => u.clientId !== (userId || socketId));
              updated.push({
                clientId: userId || socketId,
                latitude,
                longitude,
                timestamp: Date.now(),
                role: "provider",
              });
              return updated;
            });

            if (socket && socket.connected && mapRef.current) {
              console.log("📍 Provider sending location:", latitude, longitude);
              const bounds = mapRef.current.getBounds();
              const northEast = bounds.getNorthEast();
              const southWest = bounds.getSouthWest();

              socket.emit("user:locationUpdate", {
                id: userId,
                lat: latitude,
                lng: longitude,
                role: role,
                token: storedUser.access_token,
                timestamp: Date.now(),
                bounds: {
                  northEast: { lat: northEast.lat, lng: northEast.lng },
                  southWest: { lat: southWest.lat, lng: southWest.lng },
                },
              });
            }
          },
          (err) => console.error("❌ Geolocation error:", err),
          { enableHighAccuracy: true, maximumAge: 1000 }
        );
      }
    }

    return () => {
      if (watcherId.current) navigator.geolocation.clearWatch(watcherId.current);
    };
  }, [isOnline, role, socket.connected]);

  useEffect(() => {
    socket.on("map:users", (data: Location[]) => {
      console.log("📡 Providers received:", data);
      const usersArray = data.users || [];
      if (role === "client" && myLocation) {
        setLocations([
          {
            clientId: userId || socketId,
            lat: myLocation.lat,
            lng: myLocation.lng,
            timestamp: Date.now(),
            role: "client",
          },
          ...usersArray,
        ]);
      } else {
        setLocations(usersArray);
      }
    });

    return () => {
      socket.off("map:users");
    };
  }, [role, myLocation]);

  const handleMapUpdate = useCallback(() => {
    if (role !== "client" || !mapRef.current || !socket.connected) return;

    const map = mapRef.current;
    const center = map.getCenter();
    const zoom = map.getZoom();
    const bounds = map.getBounds();

    const northEast = bounds.getNorthEast();
    const southWest = bounds.getSouthWest();

    console.log("🗺️ Map updated:", { center, zoom }, northEast, southWest);

    socket.emit("map:update", {
      center: { lat: center.lat, lng: center.lng },
      zoom,
      bounds: {
        northEast: { lat: northEast.lat, lng: northEast.lng },
        southWest: { lat: southWest.lat, lng: southWest.lng },
      },
    });
  }, [role, socket.connected]);

  useEffect(() => {
    //
    if (role === "client" && mapRef.current && isAllProvider) {
      mapRef.current.on("moveend", handleMapUpdate);
      mapRef.current.on("zoomend", handleMapUpdate);

      return () => {
        mapRef.current?.off("moveend", handleMapUpdate);
        mapRef.current?.off("zoomend", handleMapUpdate);
      };
    }
  }, [role, mapBounds, handleMapUpdate, isAllProvider]);

  console.log("locations??", locations)

  const normalizedLocations = locations.map(user => ({
    clientId: user.clientId ?? user.id ?? "",
    latitude: user.latitude !== undefined
      ? Number(user.latitude)
      : Number(user.lat),
    longitude: user.longitude !== undefined
      ? Number(user.longitude)
      : Number(user.lng),
    timestamp: user.timestamp ?? Date.now(),
    name: user.name,
    status: user.status,
    role: user.role ?? user?.roles,
    email: user.email
  }));

  const visibleUsers = mapBounds
    ? normalizedLocations.filter(
      (user) =>
        typeof user.latitude === "number" &&
        typeof user.longitude === "number" &&
        !isNaN(user.latitude) &&
        !isNaN(user.longitude) &&
        mapBounds.contains(L.latLng(user.latitude, user.longitude))
    )
    : normalizedLocations;

  const getIcon = (user: Location) => {
    return user.role === "provider" ? providerIcon : clientIcon;
  };

  return (
    <div className="h-screen w-screen flex">
      <Sidebar
        users={visibleUsers}
        currentUserId={socketId}
        isOnline={isOnline}
        setIsOnline={setIsOnline}
        role={role ?? "client"}
        onBookClick={handleFetchProviders}
      />

      <div className="flex-1 relative h-full">
        {myLocation ? (
          <MapWrapper
            myLocation={myLocation}
            socketId={socketId}
            allLocations={visibleUsers}
            getIcon={getIcon}
            onBoundsChange={setMapBounds}
            mapRef={mapRef}
          />
        ) : (
          <div className="absolute inset-0 flex items-center justify-center text-2xl">
            📍 Getting location...
          </div>
        )}
      </div>
    </div>
  );
}
