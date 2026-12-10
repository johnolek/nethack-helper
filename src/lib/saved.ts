// Holds values for the rest of the visit when the browser refuses local storage
const unsaved = new Map<string, unknown>();

export function loadSaved<T>(key: string, fallback: T): T {
  try {
    const stored = localStorage.getItem(key);
    if (stored !== null) return JSON.parse(stored) as T;
  } catch {
    // falls through to the copy kept in memory
  }
  return unsaved.has(key) ? (unsaved.get(key) as T) : fallback;
}

export function saveValue(key: string, value: unknown): void {
  unsaved.set(key, value);
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // the copy in memory stands in
  }
}
