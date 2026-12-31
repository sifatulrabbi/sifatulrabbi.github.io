import React from "react";
import { Outlet } from "react-router";
import { useRouteTheme } from "./hooks/useRouteTheme";

const App: React.FC = () => {
  useRouteTheme();
  return <Outlet />;
};

export default App;
