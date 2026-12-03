"use client";
import { useEffect, useState } from "react";

/** Small persisted state in localStorage that never throws when storage is blocked. */
export function useStorage<T>(key: string, initial: T) {
  const [v, setV] = useState<T>(() => { try { const r = localStorage.getItem(key); return r ? ({ ...initial, ...JSON.parse(r) } as T) : initial; } catch { return initial; } });
  useEffect(() => { try { localStorage.setItem(key, JSON.stringify(v)); } catch { /* ignore */ } }, [key, v]);
  return [v, setV] as const;
}
