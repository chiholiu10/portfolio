type CacheEntry<T> = {
  expiresAt: number;
  value: Promise<T>;
};

export const createServerCache = <T>(ttlMs: number) => {
  let entry: CacheEntry<T> | undefined;

  return async (load: () => Promise<T>) => {
    const now = Date.now();
    if (entry && entry.expiresAt > now) return entry.value;

    const value = load();
    entry = { expiresAt: now + ttlMs, value };
    try {
      return await value;
    } catch (error) {
      if (entry?.value === value) entry = undefined;
      throw error;
    }
  };
};
