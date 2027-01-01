import {
  index,
  layout,
  route,
  type RouteConfig,
} from "@react-router/dev/routes";

export default [
  layout("layouts/DeskLayout.tsx", [
    index("modules/Dossier/DossierPage.tsx"),
    layout("layouts/FieldNotesLayout.tsx", [
      route("blogs", "modules/Blogs/BrowseBlogsPage.tsx"),
      route("blogs/read/:articleid", "modules/Blogs/ReadBlogsPage.tsx"),
      route("*", "modules/NotOnFile/route.tsx"),
    ]),
  ]),
  route("terminal", "layouts/TerminalLayout.tsx", [
    index("modules/TerminalMode/route.tsx"),
  ]),
  route("live-apps", "layouts/ToolsLayout.tsx", [
    index("modules/LiveApps/index.tsx"),
    route("html-viewer", "modules/LiveApps/HTMLViewer.tsx"),
    route("html-to-markdown", "modules/LiveApps/HTMLToMarkdown.tsx"),
  ]),
] satisfies RouteConfig;
