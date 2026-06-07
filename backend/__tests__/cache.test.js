// cache is a singleton — each test uses a unique key to avoid cross-test pollution
const cache = require('../cache');

test('stores and retrieves a value within TTL', () => {
  cache.set('c:basic', { x: 1 }, 5000);
  expect(cache.get('c:basic')).toEqual({ x: 1 });
});

test('returns null for an unknown key', () => {
  expect(cache.get('c:nonexistent_xyz')).toBeNull();
});

test('returns null after TTL has elapsed', async () => {
  cache.set('c:expire', 'soon', 30);
  await new Promise((r) => setTimeout(r, 60));
  expect(cache.get('c:expire')).toBeNull();
});

test('overwrites a key with a fresh value', () => {
  cache.set('c:overwrite', 'first', 5000);
  cache.set('c:overwrite', 'second', 5000);
  expect(cache.get('c:overwrite')).toBe('second');
});
