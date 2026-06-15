import { Navigate } from "react-router-dom";

function RoleProtectedRoute({ children, allowedRole }) {
  const token = localStorage.getItem("token");
  const role = localStorage.getItem("role");

  if (!token) {
    return <Navigate to="/" replace />;
  }

  if (role !== allowedRole) {
    return <Navigate to="/stores" replace />;
  }

  return children;
}

export default RoleProtectedRoute;