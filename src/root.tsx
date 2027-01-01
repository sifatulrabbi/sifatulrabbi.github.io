import React from "react";
import { Links, Meta, Outlet, Scripts, useMatches } from "react-router";
import { dossierMeta } from "@/modules/Dossier/text";
import { pageMeta } from "./pageMeta";
import { themeClasses } from "./routeTheme";
import ScrollPosition from "./ScrollPosition";
import "@/styles/index.css";

const fonts =
  "https://fonts.googleapis.com/css2?family=IBM+Plex+Sans+Condensed:wght@400;600;700&family=JetBrains+Mono:ital,wght@0,100..800;1,100..800&family=Source+Serif+4:ital,opsz,wght@0,8..60,400..800;1,8..60,400..600&display=swap";

const { title, description } = dossierMeta;
const portrait = "https://sifatulrabbi.com/me.jpg";

export const meta = () => pageMeta(dossierMeta);

/** The whole document, for every page and for the fallback file. */
export const Layout: React.FC<{ children: React.ReactNode }> = ({
  children,
}) => (
  <html lang="en" className={themeClasses(useMatches()).join(" ")}>
    <head>
      <meta charSet="UTF-8" />
      <link rel="icon" type="image/svg+xml" href="/logo.png" />
      <meta name="viewport" content="width=device-width, initial-scale=1.0" />
      <meta name="robots" content="index, follow" />
      <Meta />
      <meta property="og:title" content={title} />
      <meta property="og:description" content={description} />
      <meta property="og:image" content={portrait} />
      <meta property="og:url" content="https://sifatulrabbi.com" />
      <meta property="og:type" content="website" />

      <meta name="twitter:card" content="summary_large_image" />
      <meta name="twitter:site" content="@temujin_h" />
      <meta name="twitter:title" content={title} />
      <meta name="twitter:description" content={description} />
      <meta name="twitter:image" content={portrait} />

      <link rel="preconnect" href="https://fonts.googleapis.com" />
      <link
        rel="preconnect"
        href="https://fonts.gstatic.com"
        crossOrigin="anonymous"
      />
      <link href={fonts} rel="stylesheet" />
      <Links />
    </head>
    <body>
      {children}
      <ScrollPosition />
      <Scripts />
    </body>
  </html>
);

/**
 * What `__spa-fallback.html` shows until its scripts run. Every page has its
 * own HTML, so only an address with no page gets this file.
 */
export const HydrateFallback = () => null;

const Root: React.FC = () => <Outlet />;

export default Root;
