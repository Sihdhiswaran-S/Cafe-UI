import { Navigate, useLocation } from "react-router-dom";
import { useAuth } from "../../context/AuthContext";

// Blocks /admin/* until an admin is signed in, then returns them to where they were going.
export default function RequireAdmin({ children }) {
  const { admin } = useAuth();
  const location = useLocation();
  if (!admin) return <Navigate to="/admin/signin" replace state={{ from: location.pathname }} />;
  return children;
}
