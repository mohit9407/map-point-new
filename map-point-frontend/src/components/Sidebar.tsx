import {
  ChevronDownIcon,
  ChevronUpIcon,
  GlobeIcon,
  LogOutIcon,
  Mail,
  MapIcon,
  MapPinIcon,
  UserIcon,
  WifiIcon,
  WifiOffIcon,
} from "lucide-react";
import React, { useEffect, useState } from "react";
import axiosInstance from "../api/axiosInstance";

type User = {
  clientId: string;
  latitude: number;
  longitude: number;
  timestamp: number;
  role?: string;
  name?: string;
  email?: string;
};

type AddressDetails = {
  road?: string;
  city?: string;
  county?: string;
  state?: string;
  country?: string;
  postcode?: string;
};

type SidebarProps = {
  users: User[];
  currentUserId: string;
  onBookClick: () => void;
  isOnline: boolean;
  setIsOnline: (online: boolean) => void;
  role: "client" | "provider" | "admin";
};

const Sidebar: React.FC<SidebarProps> = ({
  users,
  onBookClick,
  isOnline,
  role,
  setIsOnline,
}) => {
  const [addresses, setAddresses] = useState<Record<string, AddressDetails>>(
    {}
  );
  const [expandedUserId, setExpandedUserId] = useState<string | null>(null);
  const loggedInUser = JSON.parse(localStorage.getItem('user')!)?.user

  useEffect(() => {
    users.forEach((user) => {
      if (!addresses[user.clientId]) {
        fetchAddress(user);
      }
    });
  }, [users]);

  useEffect(() => {
    if (role === "admin") {
      onBookClick();
    }
  }, [role]);

  const fetchAddress = async (user: User) => {
    try {
      const res = await fetch(
        `https://nominatim.openstreetmap.org/reverse?format=jsonv2&lat=${user.latitude}&lon=${user.longitude}`
      );
      const data = await res.json();
      setAddresses((prev) => ({
        ...prev,
        [user.clientId]: data.address || {},
      }));
    } catch (error) {
      console.error("Failed to fetch address for", user.clientId, error);
    }
  }

  const formatTime = (timestamp: number) => {
    const date = new Date(timestamp);
    return date.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });
  };

  const handleLogout = () => {
    localStorage.clear();
    axiosInstance.put(`/users/${loggedInUser.id}`, { status: 'offline' });
    window.location.reload();
  };

  const handleOfflineOnlineToggle = async (status: string) => {
    axiosInstance.put(`/users/${loggedInUser.id}`, { status }).then(() => {
      setIsOnline(status === 'online');
    });
  }

  return (
    <aside className="w-[400px] h-full flex flex-col border-r border-gray-200 bg-white z-10 overflow-hidden shadow-md">
      {(role === "client" || role === "admin") ? (
        <>
          {/* Client Role: Book button, User list, Logout */}
          <div className="flex flex-col flex-1 p-6">
            {role === "client" && <button
              className="px-6 py-3 bg-blue-500 text-white rounded-md shadow cursor-pointer hover:bg-blue-600 mb-4"
              onClick={onBookClick}
            >
              Book 🚖
            </button>}

            <div className="flex-1 overflow-auto">
              {users.length === 0 && (
                <div className="text-gray-500 italic">
                  No users visible in the current map view.
                </div>
              )}

              {users.map((user) => {
                const isExpanded = expandedUserId === user.clientId;
                const addr = addresses[user.clientId] || {};
                console.log("user2222", user);

                return (
                  <div key={user.clientId} className="border-b border-gray-200">
                    <div
                      className="flex items-center p-4 cursor-pointer hover:bg-gray-50 transition-colors duration-200"
                      onClick={() =>
                        setExpandedUserId(isExpanded ? null : user.clientId)
                      }
                    >
                      <div className="h-10 w-10 rounded-full bg-gradient-to-br from-blue-400 to-indigo-600 flex items-center justify-center text-white mr-3 shadow-md">
                        <UserIcon size={20} />
                      </div>
                      <div className="flex-1">
                        <div className="flex justify-between items-center">
                          <h3 className="font-medium text-gray-900">
                            {user?.name}
                          </h3>
                          <span className="text-xs text-gray-500">
                            {formatTime(user.timestamp)}
                          </span>
                        </div>
                        <p className="text-sm text-gray-500 flex items-center gap-1 mt-0.5">
                          <MapPinIcon size={14} className="text-red-500" />
                          {addr.city || "Unknown"}, {addr.state || ""}
                        </p>
                      </div>
                      <div
                        className={`ml-2 ${isExpanded ? "text-blue-500" : "text-gray-400"
                          } transition-colors duration-200`}
                      >
                        {isExpanded ? (
                          <ChevronUpIcon size={20} />
                        ) : (
                          <ChevronDownIcon size={20} />
                        )}
                      </div>
                    </div>

                    {isExpanded && (
                      <div className="px-4 pb-4 pt-1 text-sm grid grid-cols-2 gap-x-4 gap-y-3 animate-fadeIn">
                        <div className="col-span-2 mb-1">
                          <div className="h-1 w-20 bg-gray-200 rounded-full mx-auto"></div>
                        </div>
                        <div className="flex items-start gap-2">
                          <Mail size={16} className="text-blue-500 mt-0.5" />
                          <div className="flex-1 min-w-0">
                            <p className="text-gray-500 text-xs">Mail:</p>
                            <p
                              className="font-medium text-gray-800 truncate w-full"
                              title={user.email || ""}
                            >
                              {user.email || ""}
                            </p>
                          </div>
                        </div>
                        <div className="flex items-start gap-2">
                          <MapIcon
                            size={16}
                            className="text-green-500 mt-0.5"
                          />
                          <div>
                            <p className="text-gray-500 text-xs">County:</p>
                            <p className="font-medium text-gray-800">
                              {addr.county || ""}
                            </p>
                          </div>
                        </div>
                        <div className="flex items-start gap-2">
                          <MapPinIcon
                            size={16}
                            className="text-red-500 mt-0.5"
                          />
                          <div>
                            <p className="text-gray-500 text-xs">Address:</p>
                            <p className="font-medium text-gray-800">
                              {addr.city || "Unknown"}, {addr.state || ""}
                            </p>
                          </div>
                        </div>
                        <div className="flex items-start gap-2">
                          <GlobeIcon
                            size={16}
                            className="text-indigo-500 mt-0.5"
                          />
                          <div>
                            <p className="text-gray-500 text-xs">Country:</p>
                            <p className="font-medium text-gray-800">
                              {addr.country || ""}
                            </p>
                          </div>
                        </div>
                        <div className="flex items-start gap-2">
                          <MapIcon
                            size={16}
                            className="text-orange-500 mt-0.5"
                          />
                          <div>
                            <p className="text-gray-500 text-xs">Postcode:</p>
                            <p className="font-medium text-gray-800">
                              {addr.postcode || ""}
                            </p>
                          </div>
                        </div>
                        <div className="flex items-start gap-2">
                          <MapPinIcon
                            size={16}
                            className="text-purple-500 mt-0.5"
                          />
                          <div>
                            <p className="text-gray-500 text-xs">
                              Coordinates:
                            </p>
                            <p className="font-medium text-gray-800 text-xs">
                              {user.latitude}, {user.longitude}
                            </p>
                          </div>
                        </div>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>

            <button
              onClick={handleLogout}
              className="mt-4 flex items-center justify-center cursor-pointer w-full bg-red-500 hover:bg-red-600 text-white px-4 py-3 rounded-md transition-colors shadow-sm"
            >
              <LogOutIcon className="h-5 w-5 mr-2" />
              Logout from account
            </button>
          </div>
        </>
      ) : (
        <div className="p-6 flex flex-col items-center gap-4 bg-gradient-to-r from-blue-100 to-indigo-100">
          <div className="flex p-1 bg-gray-100 rounded-lg shadow-sm w-full max-w-xs justify-center gap-4">
            <button
              onClick={() => handleOfflineOnlineToggle('online')}
              className={`flex-1 flex items-center cursor-pointer justify-center gap-2 py-2.5 px-4 rounded-md transition-all duration-300 cursor-pointer ${isOnline
                ? "bg-emerald-500 text-white shadow-md"
                : "bg-transparent text-gray-600 hover:bg-gray-200"
                }`}
            >
              <WifiIcon size={16} className={isOnline ? "animate-pulse" : ""} />
              <span className="font-medium">Online</span>
            </button>
            <button
              onClick={() => handleOfflineOnlineToggle('offline')}
              className={`flex-1 flex items-center cursor-pointer justify-center gap-2 py-2.5 px-4 rounded-md transition-all duration-300 cursor-pointer ${!isOnline
                ? "bg-slate-700 text-white shadow-md"
                : "bg-transparent text-gray-600 hover:bg-gray-200"
                }`}
            >
              <WifiOffIcon size={16} />
              <span className="font-medium">Offline</span>
            </button>
          </div>

          <data className="mt-1">
            Loged in user: <b>{loggedInUser.email}</b>
          </data>

          <button
            onClick={handleLogout}
            className="mt-4 flex items-center justify-center w-full cursor-pointer bg-red-500 hover:bg-red-600 text-white px-4 py-3 rounded-md transition-colors shadow-sm max-w-xs"
          >
            <LogOutIcon className="h-5 w-5 mr-2" />
            Logout from account
          </button>
        </div>
      )}
    </aside>
  );
};

export default Sidebar;
