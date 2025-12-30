import { useSelector } from "react-redux";
import { Navigate, Outlet } from "react-router-dom";

function SuperAdminPrivateRoute() {
  const { currentUser } = useSelector((state) => state.user);

  const isSuperAdmin =
    currentUser &&
    (currentUser.userType === "SuperAdmin" ||
      currentUser.staff_role === "SuperAdmin");

  return isSuperAdmin ? <Outlet /> : <Navigate to="/superadmin-auth" replace />;
}

export default SuperAdminPrivateRoute;
