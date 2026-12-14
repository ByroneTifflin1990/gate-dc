import { useCallback, useEffect, useState } from "react";
import { api } from "../data";
import type { ListOptions } from "../data/backend";
import { defaultSettings } from "../lib/church";
import type { CollectionMap, CollectionName, SiteSettings } from "../lib/types";

export function useCollection<K extends CollectionName>(
  col: K,
  opts?: ListOptions & { enabled?: boolean; sort?: (a: CollectionMap[K], b: CollectionMap[K]) => number },
) {
  const [rows, setRows] = useState<CollectionMap[K][]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const enabled = opts?.enabled ?? true;
  const key = JSON.stringify(opts?.where ?? []);

  const reload = useCallback(async () => {
    if (!enabled) {
      setLoading(false);
      return;
    }
    setLoading(true);
    try {
      const r = await api.list(col, { where: opts?.where });
      r.sort(opts?.sort ?? byNewest);
      setRows(r);
      setError(null);
    } catch (e) {
      setError(e instanceof Error ? e.message : String(e));
    } finally {
      setLoading(false);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [col, key, enabled]);

  useEffect(() => {
    reload();
  }, [reload]);

  return { rows, loading, error, reload };
}

function byNewest(a: unknown, b: unknown) {
  const ka = sortKey(a);
  const kb = sortKey(b);
  return kb.localeCompare(ka);
}
function sortKey(r: unknown) {
  const o = r as { date?: string; createdAt?: number };
  return `${o.date ?? ""}|${String(o.createdAt ?? 0).padStart(15, "0")}`;
}

let settingsCache: SiteSettings | null = null;
export function useSettings() {
  const [settings, setSettings] = useState<SiteSettings>(settingsCache ?? defaultSettings);
  const [loading, setLoading] = useState(!settingsCache);
  useEffect(() => {
    api
      .getSettings()
      .then((s) => {
        settingsCache = s;
        setSettings(s);
      })
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);
  const save = async (s: SiteSettings) => {
    await api.saveSettings(s);
    settingsCache = s;
    setSettings(s);
  };
  return { settings, loading, save };
}
