import { useCallback, useEffect, useMemo, useState } from "react";
import { readMedia, MEDIA_KEY, CHANGE_KEY } from "./api.js";

/* Gallery data is local to this browser and domain; sync open tabs via storage events. */
export function useMedia() {
  const [data, setData] = useState({});
  const [broken, setBroken] = useState(() => new Set());
  useEffect(() => {
    let active = true;
    let generation = 0;
    const load = async () => {
      const current = ++generation;
      try {
        const result = await readMedia();
        if (active && current === generation) setData(result);
      } catch { if (active && current === generation) setData({}); }
    };
    const onStorage = event => { if (event.key === CHANGE_KEY || event.key === MEDIA_KEY || event.key === null) load(); };
    load();
    window.addEventListener('storage', onStorage);
    window.addEventListener('focus', load);
    window.addEventListener('ma4-media-changed', load);
    return () => {
      active = false;
      window.removeEventListener('storage', onStorage);
      window.removeEventListener('focus', load);
      window.removeEventListener('ma4-media-changed', load);
    };
  }, []);

  const markBroken = useCallback((id) => {
    setBroken((prev) => (prev.has(id) ? prev : new Set(prev).add(id)));
  }, []);

  const media = useMemo(() => {
    if (broken.size === 0) return data;
    const out = {};
    for (const [key, cat] of Object.entries(data)) {
      out[key] = { ...cat, items: (cat.items ?? []).filter((item) => !broken.has(item.id)) };
    }
    return out;
  }, [data, broken]);

  return { media, markBroken };
}

export const itemsFor = (media, key) => (media[key] && Array.isArray(media[key].items) ? media[key].items : []);
