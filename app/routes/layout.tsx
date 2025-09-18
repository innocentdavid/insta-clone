import React from "react";
import { Outlet } from "react-router";
import { AuthProvider } from "../context/authContext";

export default function Layout() {
  return (
    // <AuthProvider>
      <Outlet />
    // </AuthProvider>
  );
}
