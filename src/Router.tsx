import { createBrowserRouter } from "react-router";
import App from "./App";
import { lazyRoute } from "./lazyRoute";
import DeskLayout, { handle as desk } from "@/layouts/DeskLayout";
import DossierPage, { handle as dossier } from "@/modules/Dossier/DossierPage";
import liveAppsRoutes from "@/modules/LiveApps/router";

const router = createBrowserRouter([
  {
    path: "",
    element: <App />,
    children: [
      {
        element: <DeskLayout />,
        handle: desk,
        children: [
          {
            path: "",
            element: <DossierPage />,
            handle: dossier,
          },
          {
            path: "/blogs",
            lazy: lazyRoute(() => import("@/layouts/FieldNotesLayout")),
            children: [
              {
                path: "",
                lazy: lazyRoute(
                  () => import("@/modules/Blogs/BrowseBlogsPage"),
                ),
              },
              {
                path: "read/:articleid",
                lazy: lazyRoute(() => import("@/modules/Blogs/ReadBlogsPage")),
              },
            ],
          },
        ],
      },
      {
        path: "/terminal",
        lazy: lazyRoute(() => import("@/layouts/TerminalLayout")),
        children: [
          {
            path: "",
            lazy: lazyRoute(() => import("@/modules/TerminalMode/route")),
          },
        ],
      },
      {
        path: "/live-apps",
        lazy: lazyRoute(() => import("@/layouts/ToolsLayout")),
        children: liveAppsRoutes,
      },
    ],
  },
]);

export default router;
