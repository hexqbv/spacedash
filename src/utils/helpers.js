/**
 * Utility helpers — localStorage cache, theme, date formatting
 */

// ===== LOCAL STORAGE CACHE =====

/**
 * Save data to localStorage with a timestamp
 */
export function saveToCache(key, data) {
  const item = {
    data,
    timestamp: Date.now(),
  };
  localStorage.setItem(key, JSON.stringify(item));
}

/**
 * Read data from localStorage if it's not older than maxAgeMs
 * Default max age = 5 minutes
 */
export function readFromCache(key, maxAgeMs = 5 * 60 * 1000) {
  try {
    const raw = localStorage.getItem(key);
    if (!raw) return null;

    const item = JSON.parse(raw);
    const age = Date.now() - item.timestamp;

    if (age > maxAgeMs) {
      localStorage.removeItem(key);
      return null; // Cache expired
    }
    return item.data;
  } catch {
    return null;
  }
}

// ===== THEME =====

/**
 * Get saved theme or default to 'light'
 */
export function getSavedTheme() {
  return localStorage.getItem('theme') || 'light';
}

/**
 * Save theme preference
 */
export function saveTheme(theme) {
  localStorage.setItem('theme', theme);
  document.documentElement.setAttribute('data-theme', theme);
}

// ===== DATE FORMATTING =====

/**
 * Format an ISO date string into a readable format
 */
export function formatDate(isoString) {
  if (!isoString) return 'N/A';
  const date = new Date(isoString);
  return date.toLocaleDateString('en-IN', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  });
}

/**
 * Format a Unix timestamp to readable time
 */
export function formatTimestamp(unixTs) {
  if (!unixTs) return 'N/A';
  const date = new Date(unixTs * 1000);
  return date.toLocaleTimeString('en-IN', {
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
  });
}
