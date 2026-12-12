import { createBrowserRouter } from "react-router";
import App from "./App";
import { lazyRoute } from "./lazyRoute";
import DossierPage from "@/modules/Dossier/DossierPage";
import liveAppsRoutes from "@/modules/LiveApps/router";

const router = createBrowserRouter([
  {
    path: "",
    element: <App />,
    children: [
      {
        path: "",
        element: <DossierPage />,
      },
      {
        path: "/terminal",
        lazy: lazyRoute(() => import("@/modules/TerminalMode/route")),
      },
      {
        path: "/blogs",
        lazy: lazyRoute(() => import("@/layouts/BlogsLayout")),
        children: [
          {
            path: "",
            lazy: lazyRoute(() => import("@/modules/Blogs/BrowseBlogsPage")),
          },
          {
            path: "/blogs/read/:articleid",
            lazy: lazyRoute(() => import("@/modules/Blogs/ReadBlogsPage")),
          },
        ],
      },
      {
        path: "/live-apps",
        children: liveAppsRoutes,
      },
    ],
  },
]);

export default router;
