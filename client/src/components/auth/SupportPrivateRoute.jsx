import { useSelector } from "react-redux";
import { Outlet, Navigate } from "react-router-dom";

function SupportPrivateRoute() {
  const { currentUser } = useSelector((state) => state.user);
  return currentUser && currentUser.staff_role === "Support Staff" ? (
    <Outlet />
  ) : (
    <Navigate to="/signin" />
  );
}

export default SupportPrivateRoute;
