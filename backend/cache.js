// Simple in-memory TTL cache — avoids hammering the GitHub REST rate limit
class MemoryCache {
  constructor() {
    this._store = new Map();
  }

  get(key) {
    const entry = this._store.get(key);
    if (!entry) return null;
    if (Date.now() > entry.expiresAt) {
      this._store.delete(key);
      return null;
    }
    return entry.data;
  }

  set(key, data, ttlMs = 10 * 60 * 1000) {
    this._store.set(key, { data, expiresAt: Date.now() + ttlMs });
  }
}

module.exports = new MemoryCache();
