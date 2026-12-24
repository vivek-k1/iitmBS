export type SyncRead<T, Version> = { available: false; value?: T | null } | { available: true; value: T | null; version: Version };
export type SyncCloud<T, Version> = {
  read: () => Promise<SyncRead<T, Version>>;
  write: (value: T, previous: T | null, version: Version) => Promise<"saved" | "changed" | "unavailable">;
};
export type BrowserStorage = Pick<Storage, "getItem" | "setItem" | "key" | "length">;
export type SyncLock = (key: string, task: () => Promise<void>) => Promise<void>;
export type SyncStatus = "local" | "pending" | "synced" | "memory" | "review";
type RecordState<T, Conflict> = { plan: T; base?: T | null; revision: string; pending: boolean; conflicts?: Conflict[] };
type Merge<T> = (base: T | null, local: T, remote: T | null) => T;

export function mergeFields<T>(base: Record<string, T>, local: Record<string, T>, remote: Record<string, T>) {
  const result = { ...remote };
  for (const key of new Set([...Object.keys(base), ...Object.keys(local)])) {
    if (local[key] === base[key] && Object.hasOwn(local, key) === Object.hasOwn(base, key)) continue;
    if (Object.hasOwn(local, key)) result[key] = local[key];
    else delete result[key];
  }
  return result;
}

export function createAccountSync<T, Version, Conflict = never>(
  prefix: string, storage: BrowserStorage, merge: Merge<T>, lock: SyncLock,
  findConflicts?: (base: T | null, local: T, remote: T | null) => Conflict[],
) {
  const memory = new Map<string, RecordState<T, Conflict>>();
  const uploads = new Map<string, Promise<void>>();
  const listeners = new Set<() => void>();
  const storageKey = (id: string) => `${prefix}-${id}`;
  const revision = () => crypto.randomUUID?.() ?? `${Date.now()}-${Math.random()}`;

  function read(id: string): RecordState<T, Conflict> | null {
    const key = storageKey(id);
    if (memory.has(key)) return memory.get(key)!;
    try { return JSON.parse(storage.getItem(key) || "null") as RecordState<T, Conflict> | null; }
    catch { return null; }
  }

  function write(id: string, state: RecordState<T, Conflict>) {
    const key = storageKey(id);
    try {
      storage.setItem(key, JSON.stringify(state));
      memory.delete(key);
    } catch { memory.set(key, state); }
    listeners.forEach((notify) => notify());
  }

  function retry(id: string, cloud: SyncCloud<T, Version>) {
    const active = uploads.get(id);
    if (active) return active;
    if (!read(id)?.pending) return Promise.resolve();
    const upload = lock(storageKey(id), async () => {
      // Re-read and retry if another device won the conditional update.
      for (let attempt = 0; attempt < 8; attempt++) {
        const saved = read(id);
        if (!saved?.pending || saved.conflicts?.length) return;
        const remote = await cloud.read();
        if (!remote.available) return;
        if (read(id)?.revision !== saved.revision) continue;
        const conflicts = saved.base !== undefined ? findConflicts?.(saved.base, saved.plan, remote.value) : undefined;
        if (conflicts?.length) {
          write(id, { ...saved, conflicts });
          return;
        }
        const plan = merge(saved.base ?? null, saved.plan, remote.value);
        const result = await cloud.write(plan, remote.value, remote.version);
        if (result === "unavailable") return;
        if (result === "changed") continue;
        const latest = read(id);
        if (!latest || latest.revision === saved.revision) {
          write(id, { plan, revision: revision(), pending: false });
          return;
        }
        write(id, { ...latest, plan: merge(saved.plan, latest.plan, plan), base: plan });
      }
    }).catch(() => undefined).finally(() => { uploads.delete(id); });
    uploads.set(id, upload);
    return upload;
  }

  async function get(id: string, cloud?: SyncCloud<T, Version>) {
    const cached = read(id);
    if (!cloud) return cached?.plan ?? null;
    if (cached?.pending) {
      void retry(id, cloud);
      return cached.plan;
    }
    const remote: SyncRead<T, Version> = await cloud.read().catch(() => ({ available: false }));
    const latest = read(id);
    if (latest?.revision !== cached?.revision) return latest?.plan ?? null;
    if (!remote.available) return latest?.plan ?? remote.value ?? null;
    if (remote.value !== null) write(id, { plan: remote.value, revision: revision(), pending: false });
    return remote.value;
  }

  function save(id: string, plan: T, pending: boolean, cloud?: SyncCloud<T, Version>, previous?: T) {
    const cached = read(id);
    const updated = previous !== undefined && cached ? merge(previous, plan, cached.plan) : plan;
    const base = cached?.pending ? cached.base : cached?.plan ?? null;
    write(id, { plan: updated, base, revision: revision(), pending, conflicts: cached?.conflicts });
    return cloud ? retry(id, cloud) : Promise.resolve();
  }

  function resolveConflict(
    id: string, resolve: (cached: RecordState<T, Conflict>) => RecordState<T, Conflict> | null,
    cloud?: SyncCloud<T, Version>,
  ) {
    const cached = read(id);
    if (!cached?.conflicts?.length) return;
    const resolved = resolve(cached);
    if (!resolved) return;
    write(id, { ...resolved, revision: revision(), pending: true });
    if (cloud) void (uploads.get(id) ?? Promise.resolve()).then(() => retry(id, cloud));
  }

  function pendingIds(idPrefix: string) {
    const keyPrefix = storageKey(idPrefix);
    const keys = new Set(memory.keys());
    try {
      for (let i = 0; i < storage.length; i++) {
        const key = storage.key(i);
        if (key?.startsWith(keyPrefix)) keys.add(key);
      }
    } catch { /* use the in-memory entries */ }
    return [...keys].filter((key) => key.startsWith(keyPrefix))
      .map((key) => key.slice(prefix.length + 1)).filter((id) => read(id)?.pending);
  }

  function subscribe(notify: () => void) {
    listeners.add(notify);
    const onStorage = (event: StorageEvent) => {
      if (!event.key || event.key.startsWith(`${prefix}-`)) notify();
    };
    window.addEventListener("storage", onStorage);
    return () => {
      listeners.delete(notify);
      window.removeEventListener("storage", onStorage);
    };
  }

  function status(id: string): SyncStatus {
    if (memory.has(storageKey(id))) return "memory";
    const cached = read(id);
    if (cached?.conflicts?.length) return "review";
    return cached ? (cached.pending ? "pending" : "synced") : "local";
  }

  return {
    get, save, retry, pendingIds, status, subscribe, resolveConflict,
    cached: (id: string) => read(id)?.plan ?? null,
    conflicts: (id: string) => read(id)?.conflicts ?? [],
  };
}
