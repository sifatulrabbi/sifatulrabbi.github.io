import { createBrowserRouter } from "react-router";
import App from "./App";
import BlogsLayout from "@/layouts/BlogsLayout";
import BorwseBlogsPage from "@/modules/Blogs/BrowseBlogsPage";
import ReadBlogPage from "./modules/Blogs/ReadBlogsPage";
import liveAppsRoutes from "./modules/LiveApps/router";
import TerminalRoute from "./modules/TerminalMode/route";
import DossierPage from "./modules/Dossier/DossierPage";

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
        element: <TerminalRoute />,
      },
      {
        path: "/blogs",
        element: <BlogsLayout />,
        children: [
          {
            path: "",
            element: <BorwseBlogsPage />,
          },
          {
            path: "/blogs/read/:articleid",
            element: <ReadBlogPage />,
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
