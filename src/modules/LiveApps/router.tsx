import { type RouteObject } from "react-router";
import { lazyRoute } from "@/lazyRoute";

const liveAppsRoutes: RouteObject[] = [
  {
    index: true,
    lazy: lazyRoute(() => import("./index")),
  },
  {
    path: "/live-apps/html-viewer",
    lazy: lazyRoute(() => import("./HTMLViewer")),
  },
  {
    path: "/live-apps/html-to-markdown",
    lazy: lazyRoute(() => import("./HTMLToMarkdown")),
  },
];

export default liveAppsRoutes;
