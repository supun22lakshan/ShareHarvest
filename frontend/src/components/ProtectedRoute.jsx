import { Navigate, useLocation } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import LoadingSpinner from "./LoadingSpinner";

export default function ProtectedRoute({ children, roles }) {
  const { user, loading } = useAuth();
  const location = useLocation();
  if (loading) return <div className="container page-loading"><LoadingSpinner label="Checking your account..." /></div>;
  if (!user) return <Navigate to="/login" replace state={{ from: location }} />;
  if (roles && !roles.includes(user.role)) {
    const destination = user.role === "ADMIN" ? "/admin/reports" : user.role === "PROVIDER" ? "/manage" : "/donations";
    return <Navigate to={destination} replace />;
  }
  return children;
}
