import { useSyncExternalStore } from "react";

/*
  Tiny localStorage-backed store.
  - set() updates memory + localStorage and notifies subscribers in this tab
  - the browser "storage" event keeps OTHER tabs in sync (admin tab <-> customer tab)
  To move to a real backend later, replace the services/* files with API calls;
  the pages only talk to the services.
*/
export function createStore(key, initial) {
  const subs = new Set();

  const read = () => {
    try {
      const raw = localStorage.getItem(key);
      return raw ? JSON.parse(raw) : initial;
    } catch {
      return initial;
    }
  };

  let snapshot = read();
  const emit = () => subs.forEach((fn) => fn());

  if (typeof window !== "undefined") {
    window.addEventListener("storage", (e) => {
      if (e.key === key || e.key === null) {
        snapshot = read();
        emit();
      }
    });
  }

  return {
    key,
    get: () => snapshot,
    set(next) {
      snapshot = typeof next === "function" ? next(snapshot) : next;
      try {
        localStorage.setItem(key, JSON.stringify(snapshot));
      } catch {
        /* storage full / unavailable */
      }
      emit();
    },
    subscribe(fn) {
      subs.add(fn);
      return () => subs.delete(fn);
    },
  };
}

export const useStore = (store) =>
  useSyncExternalStore(store.subscribe, store.get);

export const uid = (prefix = "id") =>
  `${prefix}_${Date.now().toString(36)}${Math.random().toString(36).slice(2, 7)}`;
