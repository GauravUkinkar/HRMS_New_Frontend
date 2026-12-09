
import { useContext } from "react";
import { UserContext } from "../Context";
import { Navigate } from "react-router-dom";
import Loader from "./comp/Loader/Loader";

const AuthRoute = ({
  children,
  adminonly = false,
  employeeonly = false,
  otheradminonly = false,
}) => {
  const { user, loader } = useContext(UserContext);

  if (loader) {
    return <Loader />;
  }

  if (!user) {
    return <Navigate to="/login" replace />;
  }

  const role = String(user?.role || user?.crmRole || "")
    .trim()
    .toUpperCase();

  // HR / OTHER_ADMIN access
  if (role === "OTHERADMIN") {
    return otheradminonly
      ? children
      : <Navigate to="/other-admin-attendance" replace />;
  }

  // Block other roles from HR attendance page
  if (otheradminonly) {
    return <Navigate to="/" replace />;
  }

  // Admin access
  if (adminonly) {
    if (!["ADMIN", "SUPERADMIN"].includes(role)) {
      return <Navigate to="/Empdashboard" replace />;
    }
  }

  // Employee access
  if (employeeonly) {
    if (role !== "EMPLOYEE") {
      return <Navigate to="/" replace />;
    }
  }

  return children;
};

export default AuthRoute;
