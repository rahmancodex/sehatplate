"use client";
import { useEffect, useRef, useState } from "react";
import { animate } from "framer-motion";

/** Tween a number toward `target` (spring or ease). Returns the in-flight value. */
export function useAnimatedValue(target: number, opts: { spring?: boolean; duration?: number } = {}) {
  const [v, setV] = useState(target);
  const cur = useRef(target);
  useEffect(() => {
    const c = animate(cur.current, target, opts.spring
      ? { type: "spring", stiffness: 90, damping: 11, mass: 0.9, onUpdate: (x: number) => { cur.current = x; setV(x); } }
      : { duration: opts.duration ?? 0.6, ease: "easeOut", onUpdate: (x: number) => { cur.current = x; setV(x); } });
    return () => c.stop();
  }, [target]); // eslint-disable-line react-hooks/exhaustive-deps
  return v;
}

export function useLocalState<T>(key: string, initial: T) {
  const [v, setV] = useState<T>(() => { try { const r = sessionStorage.getItem(key); return r ? (JSON.parse(r) as T) : initial; } catch { return initial; } });
  useEffect(() => { try { sessionStorage.setItem(key, JSON.stringify(v)); } catch { /* ignore */ } }, [key, v]);
  return [v, setV] as const;
}
