const KEY = 'recentSearches';
const MAX = 6;

export function getRecentSearches() {
  try {
    const saved = JSON.parse(localStorage.getItem(KEY) ?? '[]');
    return Array.isArray(saved) ? saved.filter((item) => typeof item === 'string') : [];
  } catch {
    return [];
  }
}

export function addRecentSearch(query) {
  const text = query.trim();
  if (!text) return;
  const next = [
    text,
    ...getRecentSearches().filter((item) => item.toLowerCase() !== text.toLowerCase()),
  ];
  try {
    localStorage.setItem(KEY, JSON.stringify(next.slice(0, MAX)));
  } catch {
    return;
  }
}
