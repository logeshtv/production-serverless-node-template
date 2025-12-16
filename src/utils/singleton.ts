export function getSingleton<T>(key: string, init: () => T): T {
  const globalAny = globalThis as unknown as {
    __lexitySingletons?: Map<string, unknown>;
  };

  if (!globalAny.__lexitySingletons) {
    globalAny.__lexitySingletons = new Map();
  }

  if (!globalAny.__lexitySingletons.has(key)) {
    globalAny.__lexitySingletons.set(key, init());
  }

  return globalAny.__lexitySingletons.get(key) as T;
}
