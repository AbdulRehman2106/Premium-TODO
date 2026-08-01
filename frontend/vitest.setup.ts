import '@testing-library/jest-dom';

// Node 26 dropped the implicit global localStorage; jsdom exposes it via window.
// Provide a stable in-memory localStorage for both store modules and tests.
class MemoryStorage implements Storage {
  private store = new Map<string, string>();
  get length() {
    return this.store.size;
  }
  clear() {
    this.store.clear();
  }
  getItem(key: string) {
    return this.store.has(key) ? this.store.get(key)! : null;
  }
  key(index: number) {
    return Array.from(this.store.keys())[index] ?? null;
  }
  removeItem(key: string) {
    this.store.delete(key);
  }
  setItem(key: string, value: string) {
    this.store.set(key, String(value));
  }
}

const mem = new MemoryStorage();
Object.defineProperty(globalThis, "localStorage", {
  value: mem,
  writable: true,
  configurable: true,
});
Object.defineProperty(globalThis.window, "localStorage", {
  value: mem,
  writable: true,
  configurable: true,
});
