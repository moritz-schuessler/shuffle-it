// Storage can be unavailable (private mode, blocked site data); callers then
// fall back to their defaults.

export const readStorage = (key: string) => {
  try {
    return localStorage.getItem(key);
  } catch {
    return null;
  }
};

export const writeStorage = (key: string, value: string) => {
  try {
    localStorage.setItem(key, value);
  } catch {
    // Not persisting only costs the preference on the next visit.
  }
};
