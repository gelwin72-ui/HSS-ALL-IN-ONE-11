const memoryStore = new Map<string, string>();
const sessionMemoryStore = new Map<string, string>();

function canUseLocalStorage(): boolean {
  try {
    if (typeof window === 'undefined' || !window.localStorage) return false;
    const testKey = '__hss_ls_probe__';
    window.localStorage.setItem(testKey, '1');
    window.localStorage.removeItem(testKey);
    return true;
  } catch {
    return false;
  }
}

const hasLocalStorage = canUseLocalStorage();

export function safeGetItem(key: string): string | null {
  try {
    if (typeof window !== 'undefined' && window.localStorage) {
      const val = window.localStorage.getItem(key);
      if (val !== null) return val;
    }
  } catch {
    // Fallback to in-memory store when storage access is blocked (e.g. sandboxed iframe)
  }
  return memoryStore.has(key) ? memoryStore.get(key)! : null;
}

export function safeSetItem(key: string, value: string): void {
  memoryStore.set(key, value);
  try {
    if (typeof window !== 'undefined' && window.localStorage) {
      window.localStorage.setItem(key, value);
    }
  } catch {
    // Fallback already persisted in memoryStore
  }
}

export function safeRemoveItem(key: string): void {
  memoryStore.delete(key);
  try {
    if (typeof window !== 'undefined' && window.localStorage) {
      window.localStorage.removeItem(key);
    }
  } catch {
    // Ignored in restricted iframes
  }
}

export function safeGetAllKeys(): string[] {
  const keys = new Set<string>(memoryStore.keys());
  try {
    if (typeof window !== 'undefined' && window.localStorage && hasLocalStorage) {
      for (let i = 0; i < window.localStorage.length; i++) {
        const k = window.localStorage.key(i);
        if (k) keys.add(k);
      }
    }
  } catch {
    // Ignore storage errors
  }
  return Array.from(keys);
}

export function safeSessionGetItem(key: string): string | null {
  try {
    if (typeof window !== 'undefined' && window.sessionStorage) {
      const val = window.sessionStorage.getItem(key);
      if (val !== null) return val;
    }
  } catch {
    // Ignore restricted sessionStorage
  }
  return sessionMemoryStore.has(key) ? sessionMemoryStore.get(key)! : null;
}

export function safeSessionSetItem(key: string, value: string): void {
  sessionMemoryStore.set(key, value);
  try {
    if (typeof window !== 'undefined' && window.sessionStorage) {
      window.sessionStorage.setItem(key, value);
    }
  } catch {
    // Ignore restricted sessionStorage
  }
}
