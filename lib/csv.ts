import type { Day } from "./schema";
import { MEAL_KEYS } from "../store/useStore";

const q = (v: string | number) => `"${String(v).replace(/"/g, '""')}"`;
export function csvForDays(days: Record<string, Day>) {
  const rows = [["date", "meal", "food", "serving", "qty", "kcal", "carbs_g", "protein_g", "fat_g", "where", "with"]];
  for (const date of Object.keys(days).sort())
    for (const k of MEAL_KEYS) {
      const m = days[date].meals[k]; if (!m) continue;
      if (m.skipped) rows.push([date, k, "SKIPPED", "", "", "", "", "", "", m.where ?? "", m.with ?? ""] as string[]);
      for (const x of m.items) rows.push([date, k, x.name, x.serving, String(x.qty), x.kcal.toFixed(0), x.carbs.toFixed(1), x.protein.toFixed(1), x.fat.toFixed(1), m.where ?? "", m.with ?? ""]);
    }
  return "﻿" + rows.map((r) => r.map(q).join(",")).join("\n");
}
