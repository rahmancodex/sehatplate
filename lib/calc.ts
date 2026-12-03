/** Pure, tested health formulas. No UI, no storage. */
export type Cutoff = "asia" | "who";
export type Sex = "m" | "f";

/* ---------- BMI ---------- */
export const CUTOFFS: Record<Cutoff, [number, number]> = { asia: [23, 27.5], who: [25, 30] };
export const bmi = (kg: number, cm: number) => kg / (cm / 100) ** 2;
export type BmiKey = "under" | "ok" | "over" | "obese";
export const bmiCategory = (b: number, cut: Cutoff): BmiKey => {
  const [c1, c2] = CUTOFFS[cut];
  return b < 18.5 ? "under" : b < c1 ? "ok" : b < c2 ? "over" : "obese";
};
export function healthyRange(cm: number, cut: Cutoff) {
  const m2 = (cm / 100) ** 2;
  return { lo: Math.ceil(18.5 * m2), hi: Math.floor(CUTOFFS[cut][0] * m2 - 0.05) };
}
export function weightDelta(kg: number, cm: number, cut: Cutoff) {
  const { lo, hi } = healthyRange(cm, cut);
  return kg > hi ? { dir: "lose" as const, kg: Math.ceil(kg - hi) } : kg < lo ? { dir: "gain" as const, kg: Math.ceil(lo - kg) } : { dir: "ok" as const, kg: 0 };
}

/* ---------- Energy ---------- */
export const bmr = (sex: Sex, kg: number, cm: number, age: number) => 10 * kg + 6.25 * cm - 5 * age + (sex === "m" ? 5 : -161);
export const KCAL_PER_KG = 7700;
export function calorieTarget(sex: Sex, kg: number, cm: number, age: number, activity: number, kgPerWeek: number) {
  const b = bmr(sex, kg, cm, age), tdee = b * activity;
  const floor = sex === "m" ? 1500 : 1200;
  const raw = tdee + (kgPerWeek * KCAL_PER_KG) / 7;
  const target = Math.max(floor, Math.round(raw / 10) * 10);
  const capped = raw < floor;
  const protein = Math.round(kg * (kgPerWeek === 0 ? 1.2 : 1.6));
  const fat = Math.round((target * 0.25) / 9);
  const carbs = Math.max(0, Math.round((target - protein * 4 - fat * 9) / 4));
  return { bmr: b, tdee, target, capped, protein, fat, carbs, effectiveKgPerWeek: ((target - tdee) * 7) / KCAL_PER_KG };
}
export function weeksToGoal(currentKg: number, goalKg: number, kgPerWeek: number) {
  if (kgPerWeek === 0) return 0;
  const w = (goalKg - currentKg) / kgPerWeek;
  return w > 0 ? Math.ceil(w) : 0;
}

/* ---------- Water ---------- */
export const waterLitres = (kg: number, activityExtraL: number, hot: boolean) => kg * 0.033 + activityExtraL + (hot ? 0.5 : 0);
export const glassesFor = (litres: number) => Math.round(litres / 0.25);

/* ---------- Body ---------- */
export const whtr = (waist: number, height: number) => waist / height;
export const whtrCategory = (r: number) => (r < 0.5 ? "ok" : r < 0.6 ? "raised" : "high");
export const whr = (waist: number, hip: number) => waist / hip;
export const whrRisk = (sex: Sex, r: number) => (sex === "m" ? (r < 0.9 ? "ok" : r < 1 ? "raised" : "high") : r < 0.85 ? "ok" : r < 0.9 ? "raised" : "high");
/** US Navy method. Returns NaN if measurements are impossible. */
export function navyBodyFat(sex: Sex, h: number, neck: number, waist: number, hip: number) {
  const v = sex === "m"
    ? 86.01 * Math.log10(waist - neck) - 70.041 * Math.log10(h) + 36.76
    : 163.205 * Math.log10(waist + hip - neck) - 97.684 * Math.log10(h) - 78.387;
  return Number.isFinite(v) ? Math.min(60, Math.max(2, v)) : NaN;
}
export const BF_RANGES: Record<Sex, [number, number, string][]> = {
  m: [[2, 6, "Essential"], [6, 14, "Athlete"], [14, 18, "Fit"], [18, 25, "Average"], [25, 45, "High"]],
  f: [[10, 14, "Essential"], [14, 21, "Athlete"], [21, 25, "Fit"], [25, 32, "Average"], [32, 50, "High"]],
};
export const bfCategory = (sex: Sex, bf: number) => (BF_RANGES[sex].find((r) => bf < r[1]) ?? BF_RANGES[sex][4])[2];

/* ---------- Heart ---------- */
export const maxHr = (age: number) => Math.round(208 - 0.7 * age);
export const HR_ZONES = [
  { name: "Warm-up", hint: "Very light, easy breathing", lo: 0.5, hi: 0.6, color: "#BDEBF2" },
  { name: "Easy / fat burn", hint: "Can talk in full sentences", lo: 0.6, hi: 0.7, color: "#C8F169" },
  { name: "Aerobic", hint: "Brisk, short sentences", lo: 0.7, hi: 0.8, color: "#FFE08A" },
  { name: "Hard", hint: "Breathing hard, few words", lo: 0.8, hi: 0.9, color: "#FFB88F" },
  { name: "Max effort", hint: "Sprints only, short bursts", lo: 0.9, hi: 1, color: "#FF8A8A" },
] as const;
export function hrZones(age: number, rest: number) {
  const mx = maxHr(age), hrr = mx - rest;
  return HR_ZONES.map((z) => ({ ...z, from: Math.round(rest + hrr * z.lo), to: Math.round(rest + hrr * z.hi) }));
}

/* ---------- Protein ---------- */
export type ProteinLevel = 0.8 | 1.2 | 1.6;
export const proteinPerDay = (kg: number, k: ProteinLevel) => Math.round(kg * k);
export interface PItem { id: string; protein: number; kcal: number; group: string }
export interface Combo<T extends PItem> { picks: { food: T; mult: number }[]; protein: number; kcal: number }
export function proteinCombos<T extends PItem>(pool: T[], target: number, rand: () => number = Math.random, want = 3): Combo<T>[] {
  const found = new Map<string, Combo<T>>();
  const mults = [0.5, 1, 1, 1.5, 2];
  for (let i = 0; i < 6000 && found.size < 60 && pool.length > 1; i++) {
    const n = target >= 16 ? (rand() < 0.6 ? 2 : 3) : rand() < 0.5 ? 1 : 2;
    const picks: { food: T; mult: number }[] = [];
    let guard = 0;
    while (picks.length < n && guard++ < 30) {
      const f = pool[Math.floor(rand() * pool.length)];
      if (!picks.some((p) => p.food.id === f.id || p.food.group === f.group)) picks.push({ food: f, mult: mults[Math.floor(rand() * mults.length)] });
    }
    const protein = picks.reduce((a, p) => a + p.food.protein * p.mult, 0);
    if (protein >= target - 2 && protein <= target + 3) found.set(picks.map((p) => p.food.id + p.mult).sort().join("|"), { picks, protein, kcal: picks.reduce((a, p) => a + p.food.kcal * p.mult, 0) });
  }
  return [...found.values()].sort(() => rand() - 0.5).slice(0, want);
}
export const halfServings = (target: number, per: number) => Math.max(0.5, Math.round((target / per) * 2) / 2);

/* ---------- Sleep ---------- */
const CYCLE = 90, FALL_ASLEEP = 15;
/** Bed times (minutes since midnight) that let you wake at `wakeMin` at the end of a sleep cycle. */
export function bedtimes(wakeMin: number) {
  return [6, 5, 4].map((c) => ({ cycles: c, hours: (c * CYCLE) / 60, at: (((wakeMin - c * CYCLE - FALL_ASLEEP) % 1440) + 1440) % 1440 }));
}
export function wakeTimes(bedMin: number) {
  return [4, 5, 6].map((c) => ({ cycles: c, hours: (c * CYCLE) / 60, at: (bedMin + FALL_ASLEEP + c * CYCLE) % 1440 }));
}
export const fmtClock = (min: number) => { const h = Math.floor(min / 60) % 24, m = min % 60, ap = h >= 12 ? "PM" : "AM"; return `${((h + 11) % 12) + 1}:${String(m).padStart(2, "0")} ${ap}`; };

/* ---------- Activity / burn ---------- */
export const kcalBurned = (met: number, kg: number, minutes: number) => (met * kg * minutes) / 60;
export const minutesToBurn = (kcal: number, met: number, kg: number) => (kcal / (met * kg)) * 60;

/* ---------- Blood pressure (AHA/ACC 2017 categories) ---------- */
export type BpKey = "normal" | "elevated" | "stage1" | "stage2" | "crisis";
export function bpCategory(sys: number, dia: number): BpKey {
  if (sys > 180 || dia > 120) return "crisis";
  if (sys >= 140 || dia >= 90) return "stage2";
  if (sys >= 130 || dia >= 80) return "stage1";
  if (sys >= 120) return "elevated";
  return "normal";
}

/* ---------- Sugar ---------- */
export const gramsToTsp = (g: number) => g / 4;

/* ---------- Health score (radar) ---------- */
export interface ScoreInput {
  bmi: number; cutoff: Cutoff; whtr?: number; activityMinWeek?: number; sleepHours?: number; sugaryDrinksPerDay?: number; fruitVegPerDay?: number; waterAvgPct?: number;
}
const clamp = (v: number, a = 0, b = 100) => Math.min(b, Math.max(a, v));
export function healthScore(i: ScoreInput) {
  const [c1] = CUTOFFS[i.cutoff];
  const dist = i.bmi < 18.5 ? 18.5 - i.bmi : i.bmi >= c1 ? i.bmi - c1 + 0.1 : 0;
  const axes: { key: string; label: string; score: number | null }[] = [
    { key: "weight", label: "Weight", score: clamp(100 - dist * 14, 15) },
    { key: "waist", label: "Waist", score: i.whtr == null ? null : i.whtr < 0.5 ? 100 : clamp(100 - (i.whtr - 0.5) * 600, 15) },
    { key: "activity", label: "Activity", score: i.activityMinWeek == null ? null : clamp((i.activityMinWeek / 150) * 100) },
    { key: "sleep", label: "Sleep", score: i.sleepHours == null ? null : i.sleepHours >= 7 && i.sleepHours <= 9 ? 100 : clamp(100 - Math.abs(i.sleepHours - (i.sleepHours < 7 ? 7 : 9)) * 22, 10) },
    { key: "sugar", label: "Low sugar", score: i.sugaryDrinksPerDay == null ? null : clamp(100 - i.sugaryDrinksPerDay * 25, 5) },
    { key: "produce", label: "Fruit & veg", score: i.fruitVegPerDay == null ? null : clamp((i.fruitVegPerDay / 5) * 100) },
    { key: "water", label: "Hydration", score: i.waterAvgPct == null ? null : clamp(i.waterAvgPct) },
  ];
  const have = axes.filter((a) => a.score != null) as { key: string; label: string; score: number }[];
  const total = have.length ? Math.round(have.reduce((a, b) => a + b.score, 0) / have.length) : 0;
  return { axes, total, answered: have.length };
}

/* ---------- Ideal weight ---------- */
export function idealWeights(sex: Sex, cm: number) {
  const inch = cm / 2.54 - 60, m = sex === "m";
  return [
    { name: "Devine (1974)", kg: (m ? 50 : 45.5) + 2.3 * inch },
    { name: "Robinson (1983)", kg: (m ? 52 : 49) + (m ? 1.9 : 1.7) * inch },
    { name: "Miller (1983)", kg: (m ? 56.2 : 53.1) + (m ? 1.41 : 1.36) * inch },
    { name: "Hamwi (1964)", kg: (m ? 48 : 45.5) + (m ? 2.7 : 2.2) * inch },
  ];
}

/* ---------- Indian Diabetes Risk Score (Mohan et al. 2005), suits South Asians ---------- */
export type IdrsLevel = "low" | "moderate" | "high";
export function idrs(sex: Sex, age: number, waist: number, activity: 0 | 10 | 20 | 30, family: 0 | 10 | 20) {
  const a = age < 35 ? 0 : age < 50 ? 20 : 30;
  const w = sex === "m" ? (waist < 90 ? 0 : waist < 100 ? 10 : 20) : waist < 80 ? 0 : waist < 90 ? 10 : 20;
  const score = a + w + activity + family;
  const level: IdrsLevel = score < 30 ? "low" : score < 60 ? "moderate" : "high";
  return { score, level };
}

/* ---------- Steps ---------- */
export const strideCm = (sex: Sex, cm: number) => cm * (sex === "m" ? 0.415 : 0.413);
export const stepsToKm = (steps: number, stride: number) => (steps * stride) / 100000;
export const walkKcal = (km: number, kg: number) => km * kg * 0.57;

/* ---------- Body composition ---------- */
/** Lean body mass (Boer 1984) in kg. */
export const leanMass = (sex: Sex, kg: number, cm: number) => (sex === "m" ? 0.407 * kg + 0.267 * cm - 19.2 : 0.252 * kg + 0.473 * cm - 48.3);
/** Body surface area (Mosteller) in m². */
export const bsa = (kg: number, cm: number) => Math.sqrt((kg * cm) / 3600);
/** Body Roundness Index (Thomas 2013). */
export function bri(waist: number, height: number) {
  const e = Math.sqrt(1 - (waist / (2 * Math.PI) / (0.5 * height)) ** 2);
  return Number.isFinite(e) ? 364.2 - 365.5 * e : NaN;
}
export const ffmi = (leanKg: number, cm: number) => leanKg / (cm / 100) ** 2;

/* ---------- Goal date ---------- */
export function goalDate(currentKg: number, goalKg: number, kgPerWeek: number, from = new Date()) {
  if (kgPerWeek === 0 || (goalKg - currentKg) * kgPerWeek <= 0) return null;
  const weeks = Math.ceil(Math.abs(goalKg - currentKg) / Math.abs(kgPerWeek));
  const d = new Date(from.getTime() + weeks * 7 * 86400000);
  return { weeks, date: d };
}

/* ---------- Strength & running ---------- */
export const oneRepMax = (w: number, reps: number) => (reps <= 1 ? w : w * (1 + reps / 30)); // Epley
export const repPercent = (reps: number) => Math.max(0.5, 1 / (1 + reps / 30));
export const paceMinPerKm = (km: number, minutes: number) => minutes / km;
export const fmtPace = (p: number) => { const m = Math.floor(p), s = Math.round((p - m) * 60); return `${m}:${String(s === 60 ? 0 : s).padStart(2, "0")}`; };
export const racePredict = (km: number, minutes: number, target: number) => minutes * (target / km) ** 1.06; // Riegel

/* ---------- Salt ---------- */
export const SALT_LIMIT_G = 5;
