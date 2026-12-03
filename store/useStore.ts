"use client";
import { create } from "zustand";
import { DEFAULTS, StoreSchema, type DiaryItem, type Food, type MealKey, type Profile, type Goal, type StoreData, type Day } from "../lib/schema";
import { bmi as calcBmi } from "../lib/calc";

let ready = false;
let t: ReturnType<typeof setTimeout> | undefined;
const KEY = "sehatplate.v2", OLD = "sehatplate.v1";

/** Load v2 (validated), else migrate v1, else defaults. Corrupt data never crashes the app. */
function load(): StoreData {
  try {
    const raw = localStorage.getItem(KEY);
    if (raw) { const p = StoreSchema.safeParse(JSON.parse(raw)); if (p.success) return p.data; }
  } catch { /* ignore */ }
  try {
    const raw = localStorage.getItem(OLD);
    if (raw) {
      const o = JSON.parse(raw), d = structuredClone(DEFAULTS);
      const p = o.profile ?? {};
      if (p.h) d.profile.heightCm = p.h; if (p.w) d.profile.weightKg = p.w;
      if (p.age) d.profile.age = p.age; if (p.sex) d.profile.sex = p.sex; if (p.cut) d.profile.cutoff = p.cut; if (p.act) d.profile.activity = p.act;
      if (o.goal) d.goal = { ...d.goal, ...o.goal };
      for (const [date, day] of Object.entries<any>(o.days ?? {})) {
        const meals: Day["meals"] = {};
        for (const [k, m] of Object.entries<any>(day.meals ?? {})) {
          meals[k as MealKey] = { skipped: m.skipped, where: m.where, with: m.with, items: (m.items ?? []).map((x: any, i: number) => ({ id: `m${i}`, name: x.name, serving: x.amount, qty: x.qty ?? 1, kcal: x.kcal, carbs: x.carbs, protein: x.protein, fat: x.fat, per: { kcal: x.base?.kcal ?? x.kcal, carbs: x.base?.carbs ?? x.carbs, protein: x.base?.protein ?? x.protein, fat: x.base?.fat ?? x.fat } })) };
        }
        d.days[date] = { meals, water: day.water ?? 0 };
      }
      const ok = StoreSchema.safeParse(d); if (ok.success) return ok.data;
    }
  } catch { /* ignore */ }
  return structuredClone(DEFAULTS);
}

interface Actions {
  setProfile: (p: Partial<Profile>) => void;
  setGoal: (g: Partial<Goal>) => void;
  addItem: (date: string, meal: MealKey, food: Food, qty: number) => void;
  addCustom: (date: string, meal: MealKey, f: Omit<Food, "id">) => void;
  removeItem: (date: string, meal: MealKey, id: string) => void;
  toggleSkip: (date: string, meal: MealKey) => void;
  setMealMeta: (date: string, meal: MealKey, k: "where" | "with", v: string) => void;
  copyMeal: (from: string, to: string, meal: MealKey) => boolean;
  setWater: (date: string, n: number) => void;
  clearDay: (date: string) => void;
  logWeight: (date: string) => void;
  removeWeight: (date: string) => void;
  resetAll: () => void;
  hydrate: () => void;
}
export type Store = StoreData & Actions;

const uid = () => Math.random().toString(36).slice(2, 9);
const ensureDay = (days: StoreData["days"], date: string): Day => (days[date] ??= { meals: {}, water: 0 });

export const useStore = create<Store>((set, get) => {
  const mutate = (fn: (d: StoreData) => void) => set((s) => { const next = structuredClone({ version: s.version, profile: s.profile, goal: s.goal, days: s.days, weightLog: s.weightLog }) as StoreData; fn(next); return next; });
  return {
    ...structuredClone(DEFAULTS),
    hydrate: () => { set(load()); ready = true; },
    setProfile: (p) => mutate((d) => { Object.assign(d.profile, p); }),
    setGoal: (g) => mutate((d) => { Object.assign(d.goal, g); }),
    addItem: (date, meal, f, qty) => mutate((d) => {
      const m = (ensureDay(d.days, date).meals[meal] ??= { items: [] }); m.skipped = false;
      const per = { kcal: f.kcal, carbs: f.carbs, protein: f.protein, fat: f.fat };
      m.items.push({ id: uid(), name: f.name, serving: f.serving, qty, kcal: f.kcal * qty, carbs: f.carbs * qty, protein: f.protein * qty, fat: f.fat * qty, per });
    }),
    addCustom: (date, meal, f) => get().addItem(date, meal, { ...f, id: "custom" }, 1),
    removeItem: (date, meal, id) => mutate((d) => { const m = d.days[date]?.meals[meal]; if (m) m.items = m.items.filter((x) => x.id !== id); }),
    toggleSkip: (date, meal) => mutate((d) => { const m = (ensureDay(d.days, date).meals[meal] ??= { items: [] }); m.skipped = !m.skipped; }),
    setMealMeta: (date, meal, k, v) => mutate((d) => { const m = (ensureDay(d.days, date).meals[meal] ??= { items: [] }); m[k] = v; }),
    copyMeal: (from, to, meal) => {
      const src = get().days[from]?.meals[meal]; if (!src?.items.length) return false;
      mutate((d) => { const m = (ensureDay(d.days, to).meals[meal] ??= { items: [] }); m.skipped = false; m.items.push(...src.items.map((x: DiaryItem) => ({ ...x, id: uid() }))); });
      return true;
    },
    setWater: (date, n) => mutate((d) => { ensureDay(d.days, date).water = Math.max(0, Math.min(40, n)); }),
    clearDay: (date) => mutate((d) => { const w = d.days[date]?.water ?? 0; d.days[date] = { meals: {}, water: w }; }),
    logWeight: (date) => mutate((d) => {
      const e = { date, weightKg: d.profile.weightKg, bmi: Math.round(calcBmi(d.profile.weightKg, d.profile.heightCm) * 10) / 10 };
      d.weightLog = [...d.weightLog.filter((x) => x.date !== date), e].sort((a, b) => a.date.localeCompare(b.date));
    }),
    removeWeight: (date) => mutate((d) => { d.weightLog = d.weightLog.filter((x) => x.date !== date); }),
    resetAll: () => set(() => structuredClone(DEFAULTS)),
  };
});

useStore.subscribe((s) => {
  if (!ready) return;
  clearTimeout(t);
  t = setTimeout(() => {
    try { localStorage.setItem(KEY, JSON.stringify({ version: 2, profile: s.profile, goal: s.goal, days: s.days, weightLog: s.weightLog })); } catch { /* storage may be blocked */ }
  }, 250);
});

/* ---------- selectors / helpers ---------- */
export const iso = (d: Date) => new Date(d.getTime() - d.getTimezoneOffset() * 60000).toISOString().slice(0, 10);
export const todayIso = () => iso(new Date());
export const addDays = (s: string, n: number) => { const d = new Date(s + "T12:00:00"); d.setDate(d.getDate() + n); return iso(d); };
export const prettyDate = (s: string, o: Intl.DateTimeFormatOptions = { weekday: "long", day: "numeric", month: "short" }) => new Date(s + "T12:00:00").toLocaleDateString("en-GB", o);
export const MEAL_KEYS: MealKey[] = ["breakfast", "lunch", "dinner", "snacks"];
export const dayTotals = (day?: Day) => {
  const t = { kcal: 0, carbs: 0, protein: 0, fat: 0 };
  if (day) for (const k of MEAL_KEYS) for (const x of day.meals[k]?.items ?? []) { t.kcal += x.kcal; t.carbs += x.carbs; t.protein += x.protein; t.fat += x.fat; }
  return t;
};
