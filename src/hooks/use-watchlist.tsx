import { useCallback, useEffect, useState } from "react";

// Watchlist feature: lets a trader "star" coins so their favourite pairs stay
// front-of-mind across the dashboard. The set of starred symbols is persisted
// to localStorage so it survives reloads, and kept in sync between open tabs
// (native `storage` event) and between components inside the same tab (a custom
// window event, since `storage` does not fire in the tab that made the change).

const STORAGE_KEY = "ats:watchlist";
const SYNC_EVENT = "ats:watchlist-changed";

function readWatchlist(): string[] {
  if (typeof window === "undefined") return [];
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed.filter((s): s is string => typeof s === "string") : [];
  } catch (error) {
    console.error("Failed to read watchlist from storage:", error);
    return [];
  }
}

function writeWatchlist(symbols: string[]) {
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(symbols));
    // Notify listeners in the current tab; `storage` only reaches other tabs.
    window.dispatchEvent(new CustomEvent(SYNC_EVENT, { detail: symbols }));
  } catch (error) {
    console.error("Failed to persist watchlist to storage:", error);
  }
}

export function useWatchlist() {
  const [symbols, setSymbols] = useState<string[]>(readWatchlist);

  // Keep this hook instance in step with changes made anywhere else.
  useEffect(() => {
    const syncFromStorage = () => setSymbols(readWatchlist());
    const syncFromEvent = (event: Event) => {
      const detail = (event as CustomEvent<string[]>).detail;
      setSymbols(Array.isArray(detail) ? detail : readWatchlist());
    };

    window.addEventListener("storage", syncFromStorage);
    window.addEventListener(SYNC_EVENT, syncFromEvent);
    return () => {
      window.removeEventListener("storage", syncFromStorage);
      window.removeEventListener(SYNC_EVENT, syncFromEvent);
    };
  }, []);

  const isWatched = useCallback(
    (symbol: string) => symbols.includes(symbol),
    [symbols],
  );

  const toggle = useCallback((symbol: string) => {
    setSymbols((current) => {
      const next = current.includes(symbol)
        ? current.filter((s) => s !== symbol)
        : [...current, symbol];
      writeWatchlist(next);
      return next;
    });
  }, []);

  const clear = useCallback(() => {
    setSymbols([]);
    writeWatchlist([]);
  }, []);

  return { symbols, isWatched, toggle, clear, count: symbols.length };
}
