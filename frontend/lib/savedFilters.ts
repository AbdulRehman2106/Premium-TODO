export type SavedFilter = {
  name: string;
  sortBy: "title" | "priority" | "date";
  sortOrder: "asc" | "desc";
  statusFilter: string;
  priorityFilter: string;
};

const STORAGE_KEY = "neural_saved_filters";

function getStored(): SavedFilter[] {
  if (typeof window === "undefined") return [];
  try {
    return JSON.parse(localStorage.getItem(STORAGE_KEY) || "[]");
  } catch {
    return [];
  }
}

function setStored(filters: SavedFilter[]) {
  if (typeof window !== "undefined") {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(filters));
  }
}

export function getSavedFilters(): SavedFilter[] {
  return getStored();
}

export function saveFilter(filter: SavedFilter): void {
  const filters = getStored().filter((f) => f.name !== filter.name);
  setStored([...filters, filter]);
}

export function deleteFilter(name: string): void {
  setStored(getStored().filter((f) => f.name !== name));
}

export function renameFilter(oldName: string, newName: string): boolean {
  const filters = getStored();
  const idx = filters.findIndex((f) => f.name === oldName);
  if (idx === -1) return false;
  if (filters.some((f) => f.name === newName)) return false;
  filters[idx].name = newName;
  setStored(filters);
  return true;
}
