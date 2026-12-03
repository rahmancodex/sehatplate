import type { Profile } from "./schema";
import { bmi, bmiCategory, calorieTarget, healthyRange, whtr } from "./calc";
import { BMI_META } from "../data/content";

export const CONCERNS = [
  { value: "weight", icon: "⚖️", title: "Weight management", desc: "Lose or gain weight safely" },
  { value: "nutrition", icon: "🥗", title: "Diet & nutrition", desc: "Protein, meals, desi food plan" },
  { value: "fitness", icon: "🏃", title: "Fitness & activity", desc: "Exercise, steps, gym basics" },
  { value: "diabetes", icon: "🩸", title: "Diabetes / BP risk", desc: "Family history or high readings" },
  { value: "sleep", icon: "😴", title: "Sleep & stress", desc: "Rest, energy, wellbeing" },
  { value: "other", icon: "💬", title: "Something else", desc: "Tell us in your own words" },
] as const;
export type Concern = (typeof CONCERNS)[number]["value"];

/** Plain-text summary of a visitor's numbers, used for consultation messages. */
export function resultsSummary(p: Profile) {
  const b = bmi(p.weightKg, p.heightCm), cat = BMI_META[bmiCategory(b, p.cutoff)].name, hr = healthyRange(p.heightCm, p.cutoff);
  const c = calorieTarget(p.sex, p.weightKg, p.heightCm, p.age ?? 20, p.activity, p.goalKgPerWeek);
  const lines = [
    `Age: ${p.age ?? 20}, ${p.sex === "m" ? "male" : "female"}`,
    `Height ${p.heightCm} cm, weight ${p.weightKg} kg`,
    `BMI ${b.toFixed(1)} (${cat}, ${p.cutoff === "asia" ? "South Asian" : "WHO"} cut-offs), healthy range ${hr.lo}-${hr.hi} kg`,
    `Daily calories about ${c.target} kcal, protein ${c.protein} g`,
  ];
  if (p.waistCm) lines.push(`Waist ${p.waistCm} cm (waist/height ${whtr(p.waistCm, p.heightCm).toFixed(2)})`);
  if (p.sleepHours) lines.push(`Sleep ${p.sleepHours} h a night`);
  return lines.join("\n");
}
