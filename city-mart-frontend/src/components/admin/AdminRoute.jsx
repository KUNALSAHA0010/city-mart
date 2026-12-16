
import { Navigate } from "react-router-dom";

function AdminRoute({ children }) {

  const token = sessionStorage.getItem("citymart_token");
  const userData = sessionStorage.getItem("citymart_user");

  if (!token || !userData) {
    return <Navigate to="/login" replace />;
  }

  let user;

  try {

    user = JSON.parse(userData);

  } catch {

    sessionStorage.removeItem("citymart_user");
    sessionStorage.removeItem("citymart_token");

    return <Navigate to="/login" replace />;
  }

  if (user.role !== "ADMIN") {
    return <Navigate to="/" replace />;
  }

  return children;
}

export default AdminRoute;
