/** What a route module exports as `handle`. The theme is a class for `<html>`, and nested routes add theirs. */
export type RouteHandle = { theme: string };

export function themeClasses(matches: { handle: unknown }[]): string[] {
  return matches.flatMap(
    ({ handle }) => (handle as Partial<RouteHandle> | undefined)?.theme ?? [],
  );
}
