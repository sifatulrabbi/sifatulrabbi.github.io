import type { ComponentType } from "react";
import type { RouteHandle } from "./routeTheme";

type RouteModule = { default: ComponentType; handle?: RouteHandle };

export function lazyRoute(load: () => Promise<RouteModule>) {
  return async () => {
    const { default: Component, handle } = await load();
    return { Component, handle };
  };
}
