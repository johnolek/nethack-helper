// What nethack.app's page and the build give the script, stood in for in specs
import { vi } from "vitest";

/**
 * @param refusesReads Makes getItem throw, as a browser that blocks storage does
 * @returns The map that holds what the script saves in localStorage
 */
export function stubScriptGlobals(refusesReads = false): Map<string, string> {
  const stored = new Map<string, string>();
  vi.stubGlobal("localStorage", {
    getItem: (key: string) => {
      if (refusesReads) throw new DOMException("The operation is insecure.", "SecurityError");
      return stored.get(key) ?? null;
    },
    setItem: (key: string, value: string) => stored.set(key, value),
  });
  // The build puts values in place of these names
  vi.stubGlobal("POCKET_NETHACK_URL", "https://site.test");
  vi.stubGlobal("BUILD_VERSION", "1");
  return stored;
}
