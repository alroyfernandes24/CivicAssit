const BOOKMARKS_KEY = "civicassist_bookmarks_v1";

type BookmarkChangeListener = () => void;

const listeners: BookmarkChangeListener[] = [];

export function getBookmarkedIds(): string[] {
  try {
    const raw = localStorage.getItem(BOOKMARKS_KEY);
    if (!raw) {
      return [];
    }
    const parsed = JSON.parse(raw) as unknown;
    if (!Array.isArray(parsed)) {
      return [];
    }
    return parsed.filter((item): item is string => typeof item === "string");
  } catch {
    return [];
  }
}

function saveBookmarkedIds(ids: string[]): void {
  localStorage.setItem(BOOKMARKS_KEY, JSON.stringify(ids));
  updateSavedCountBadge();
  listeners.forEach((cb) => cb());
}

export function isBookmarked(serviceId: string): boolean {
  return getBookmarkedIds().includes(serviceId);
}

export function toggleBookmark(serviceId: string): boolean {
  const current = getBookmarkedIds();
  const exists = current.includes(serviceId);
  const next = exists
    ? current.filter((id) => id !== serviceId)
    : [...current, serviceId];
  saveBookmarkedIds(next);
  return !exists;
}

export function removeBookmark(serviceId: string): void {
  const next = getBookmarkedIds().filter((id) => id !== serviceId);
  saveBookmarkedIds(next);
}

export function clearAllBookmarks(): void {
  saveBookmarkedIds([]);
}

export function updateSavedCountBadge(): void {
  const badge = document.getElementById("saved-count-badge");
  if (badge) {
    badge.textContent = String(getBookmarkedIds().length);
  }
}

export function onBookmarksChange(listener: BookmarkChangeListener): void {
  listeners.push(listener);
}
