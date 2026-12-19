export interface RouteMatch {
  name: string;
  params: Record<string, string>;
  /** One extra part after the pattern: the id of something on the page to scroll to */
  section: string | null;
  /** The address without the section */
  base: string;
}

/** The segment as written when its percent escapes are malformed */
function decoded(segment: string): string {
  try {
    return decodeURIComponent(segment);
  } catch {
    return segment;
  }
}

/**
 * Patterns look like "monster/:slug" or "items/:tab?". The first one the address fits wins.
 */
export function matchRoute(patterns: Record<string, string>, path: string): RouteMatch | null {
  const segments = path ? path.split("/") : [];
  for (const [name, pattern] of Object.entries(patterns)) {
    const parts = pattern ? pattern.split("/") : [];
    // the start page takes no section
    if (!parts.length && segments.length) continue;
    const params: Record<string, string> = {};
    let used = 0;
    let fits = true;
    for (let i = 0; i < parts.length && fits; i++) {
      const part = parts[i];
      const segment = segments[i];
      if (!part.startsWith(":")) {
        fits = part === segment;
        if (fits) used = i + 1;
      } else if (segment !== undefined) {
        params[part.slice(1).replace(/\?$/, "")] = decoded(segment);
        used = i + 1;
      } else {
        fits = part.endsWith("?");
      }
    }
    if (!fits || segments.length > used + 1) continue;
    const section = segments.length === used + 1 ? decoded(segments[used]) : null;
    return { name, params, section, base: segments.slice(0, used).join("/") };
  }
  return null;
}
