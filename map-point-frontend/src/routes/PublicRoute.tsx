import { Navigate } from "react-router-dom";
import type { JSX } from "react";
const PublicRoute = ({ children }: { children: JSX.Element }) => {
  const storedUser = localStorage.getItem("user");
  const user = storedUser ? JSON.parse(storedUser) : null;
  const hasToken = user?.access_token;

  if (hasToken) {
    return <Navigate to="/map" replace />;
  }

  return children;
};

export default PublicRoute;
