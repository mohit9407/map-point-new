import { Navigate } from "react-router-dom";
import type { JSX } from "react";

const PrivateRoute = ({ children }: { children: JSX.Element }) => {
  const storedUser = localStorage.getItem("user");
  const user = storedUser ? JSON.parse(storedUser) : null;
  const hasToken = user?.access_token;

  if (!hasToken) {
    return <Navigate to="/login" replace />;
  }

  return children;
};

export default PrivateRoute;