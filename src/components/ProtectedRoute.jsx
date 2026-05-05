import { Navigate } from "react-router-dom";

export default function ProtectedRoute({ children }) {

  const user = localStorage.getItem("user");

  // ❌ if not logged in → go login
  if (!user) {
    return <Navigate to="/login" replace />;
  }

  // ✅ if logged in → allow access
  return children;
}