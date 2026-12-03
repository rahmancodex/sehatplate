import type { StoreData } from "./schema";
import { BF_RANGES, CUTOFFS, bfCategory, bmi as calcBmi, bmiCategory, bpCategory, calorieTarget, healthScore, healthyRange, hrZones, maxHr, navyBodyFat, whtr as calcWhtr, waterLitres, weightDelta } from "./calc";
import { BMI_META, BP_META } from "../data/content";
import { MEAL_KEYS, addDays, dayTotals, prettyDate, todayIso } from "../store/useStore";

export interface ReportExtras { bp?: { sys: number; dia: number }; name?: string }
const hex = (h: string) => [parseInt(h.slice(1, 3), 16), parseInt(h.slice(3, 5), 16), parseInt(h.slice(5, 7), 16)] as [number, number, number];

/** Builds a clean A4 PDF health report from stored data. jsPDF is loaded on demand. */
export async function buildReport(s: StoreData, ex: ReportExtras = {}) {
  const { jsPDF } = await import("jspdf");
  const doc = new jsPDF({ unit: "mm", format: "a4" });
  const W = 210, M = 16;
  const p = s.profile, age = p.age ?? 20;
  const b = calcBmi(p.weightKg, p.heightCm), cat = bmiCategory(b, p.cutoff), meta = BMI_META[cat];
  let y = 0;
  const page = () => { doc.addPage(); y = 20; };
  const need = (h: number) => { if (y + h > 278) page(); };
  const h2 = (t: string) => { need(14); doc.setFont("helvetica", "bold").setFontSize(14).setTextColor(11, 61, 42).text(t, M, y); doc.setDrawColor(200, 241, 105).setLineWidth(1.2).line(M, y + 2, M + 22, y + 2); y += 9; };
  const row = (k: string, v: string) => { need(7); doc.setFont("helvetica", "normal").setFontSize(10.5).setTextColor(95, 109, 100).text(k, M, y); doc.setFont("helvetica", "bold").setTextColor(17, 39, 28).text(v, M + 62, y); y += 6.2; };
  const para = (t: string, size = 9.5, col: [number, number, number] = [95, 109, 100]) => { doc.setFont("helvetica", "normal").setFontSize(size).setTextColor(...col); const lines = doc.splitTextToSize(t, W - 2 * M); need(lines.length * 4.6 + 2); doc.text(lines, M, y); y += lines.length * 4.6 + 2; };

  /* header */
  doc.setFillColor(11, 61, 42).rect(0, 0, W, 44, "F");
  doc.setFillColor(200, 241, 105).circle(W - 18, 8, 22, "F"); doc.setFillColor(255, 122, 89).circle(W - 44, 40, 10, "F");
  doc.setFont("helvetica", "bold").setFontSize(26).setTextColor(255, 255, 255).text("SehatPlate", M, 21);
  doc.setFontSize(13).setTextColor(200, 241, 105).text("Personal health report", M, 30);
  doc.setFont("helvetica", "normal").setFontSize(9.5).setTextColor(220, 235, 226).text(`Generated ${prettyDate(todayIso(), { day: "numeric", month: "long", year: "numeric" })} · ${location.host}`, M, 38);
  if (ex.name || p.name) doc.setFont("helvetica", "bold").setFontSize(11).setTextColor(255, 255, 255).text(`Prepared for ${ex.name || p.name}`, W - M, 41, { align: "right" });
  y = 56;

  /* BMI */
  h2("Body mass index");
  doc.setFont("helvetica", "bold").setFontSize(34).setTextColor(17, 39, 28).text(b.toFixed(1), M, y + 6);
  const [r, g, bl] = hex(meta.color);
  doc.setFillColor(r, g, bl).setDrawColor(17, 39, 28).setLineWidth(0.6).roundedRect(M + 36, y - 4, 44, 11, 5, 5, "FD");
  doc.setFontSize(12).setTextColor(17, 39, 28).text(meta.name, M + 58, y + 3.2, { align: "center" });
  y += 14;
  /* scale bar */
  const [c1, c2] = CUTOFFS[p.cutoff], sx = M, sw = W - 2 * M, lo = 12, hi = 40;
  const X = (v: number) => sx + ((Math.min(hi, Math.max(lo, v)) - lo) / (hi - lo)) * sw;
  ([[12, 18.5, "#4C9BE8"], [18.5, c1, "#7BE495"], [c1, c2, "#FFC83D"], [c2, 40, "#FF7A7A"]] as [number, number, string][]).forEach(([a, z, c]) => { doc.setFillColor(...hex(c)).rect(X(a), y, X(z) - X(a), 5, "F"); });
  doc.setFillColor(17, 39, 28).triangle(X(b) - 2, y - 3, X(b) + 2, y - 3, X(b), y, "F");
  doc.setFontSize(8).setTextColor(95, 109, 100).setFont("helvetica", "normal"); [18.5, c1, c2].forEach((v) => doc.text(String(v), X(v), y + 9, { align: "center" }));
  y += 14;
  const hr = healthyRange(p.heightCm, p.cutoff), d = weightDelta(p.weightKg, p.heightCm, p.cutoff);
  row("Height / weight", `${p.heightCm} cm / ${p.weightKg} kg`);
  row("Cut-offs used", p.cutoff === "asia" ? "South Asian (WHO expert consultation): 23 and 27.5" : "Standard WHO: 25 and 30");
  row("Healthy weight for your height", `${hr.lo} to ${hr.hi} kg`);
  row("To reach the healthy range", d.dir === "ok" ? "You are inside it" : `${d.dir === "lose" ? "Lose" : "Gain"} about ${d.kg} kg`);
  para(meta.msg); y += 2;

  /* energy */
  const e = calorieTarget(p.sex, p.weightKg, p.heightCm, age, p.activity, p.goalKgPerWeek);
  h2("Energy and macros");
  row("Resting energy (BMR)", `${Math.round(e.bmr)} kcal`); row("With activity (TDEE)", `${Math.round(e.tdee)} kcal`);
  row("Daily calorie goal", `${e.target} kcal`);
  row("Macros", `Carbs ${e.carbs} g · Protein ${e.protein} g · Fat ${e.fat} g`);
  row("Water", `about ${waterLitres(p.weightKg, 0.2, false).toFixed(1)} litres a day`);
  y += 2;

  /* body */
  if (p.waistCm || p.neckCm) {
    h2("Body measurements");
    if (p.waistCm) { const r2 = calcWhtr(p.waistCm, p.heightCm); row("Waist", `${p.waistCm} cm`); row("Waist-to-height ratio", `${r2.toFixed(2)} (${r2 < 0.5 ? "healthy" : r2 < 0.6 ? "increased risk" : "high risk"}), keep waist under ${Math.floor(p.heightCm / 2)} cm`); }
    if (p.waistCm && p.neckCm) { const bf = navyBodyFat(p.sex, p.heightCm, p.neckCm, p.waistCm, p.hipCm ?? 95); if (!Number.isNaN(bf)) row("Body fat (US Navy method)", `${bf.toFixed(1)}% (${bfCategory(p.sex, bf)}); ${BF_RANGES[p.sex][3][0]}-${BF_RANGES[p.sex][3][1]}% is average`); }
    y += 2;
  }
  if (ex.bp) { const k = bpCategory(ex.bp.sys, ex.bp.dia); h2("Blood pressure"); row("Reading", `${ex.bp.sys}/${ex.bp.dia} mmHg`); row("Category", BP_META[k].name); para(BP_META[k].text); }

  /* heart */
  h2("Heart-rate zones");
  const rest = p.restingHr ?? 70;
  row("Max heart rate (Tanaka)", `${maxHr(age)} bpm`); row("Resting heart rate", `${rest} bpm`);
  hrZones(age, rest).forEach((z) => { row(z.name, `${z.from} to ${z.to} bpm`); });
  y += 2;

  /* score */
  const days7 = [...Array(7)].map((_, i) => s.days[addDays(todayIso(), -i)]);
  const logged = days7.filter((d2) => d2 && dayTotals(d2).kcal > 0).length;
  const waterAvg = days7.filter(Boolean).length ? (days7.reduce((a, d2) => a + (d2?.water ?? 0), 0) / Math.max(1, days7.filter(Boolean).length) / s.goal.water) * 100 : undefined;
  const sc = healthScore({ bmi: b, cutoff: p.cutoff, whtr: p.waistCm ? calcWhtr(p.waistCm, p.heightCm) : undefined, activityMinWeek: p.activityMinWeek, sleepHours: p.sleepHours, sugaryDrinksPerDay: p.sugaryDrinksPerDay, fruitVegPerDay: p.fruitVegPerDay, waterAvgPct: waterAvg });
  h2(`Wellness score: ${sc.total} / 100`);
  sc.axes.forEach((a) => {
    need(8); doc.setFont("helvetica", "normal").setFontSize(10).setTextColor(95, 109, 100).text(a.label, M, y);
    doc.setFillColor(240, 230, 208).roundedRect(M + 40, y - 3.4, 90, 4, 2, 2, "F");
    if (a.score != null) { doc.setFillColor(a.score >= 75 ? 27 : a.score >= 50 ? 242 : 229, a.score >= 75 ? 155 : a.score >= 50 ? 165 : 72, a.score >= 75 ? 99 : a.score >= 50 ? 22 : 77).roundedRect(M + 40, y - 3.4, Math.max(2, (a.score / 100) * 90), 4, 2, 2, "F"); doc.setFont("helvetica", "bold").setTextColor(17, 39, 28).text(String(Math.round(a.score)), M + 134, y); }
    else doc.setTextColor(160, 160, 150).text("not answered", M + 134, y);
    y += 7;
  });
  y += 2;

  /* diary */
  h2("Food diary, last 7 days");
  if (!logged) para("No meals were logged in the last 7 days.");
  else {
    need(10); doc.setFont("helvetica", "bold").setFontSize(9.5).setTextColor(11, 61, 42);
    ["Day", "kcal", "Carbs g", "Protein g", "Fat g", "Water"].forEach((t, i) => doc.text(t, M + [0, 40, 68, 95, 126, 152][i], y));
    y += 2; doc.setDrawColor(17, 39, 28).setLineWidth(0.4).line(M, y, W - M, y); y += 5;
    for (let i = 6; i >= 0; i--) {
      const date = addDays(todayIso(), -i), day = s.days[date], t = dayTotals(day); need(7);
      doc.setFont("helvetica", "normal").setFontSize(9.5).setTextColor(17, 39, 28);
      const vals = [prettyDate(date, { weekday: "short", day: "numeric", month: "short" }), t.kcal ? String(Math.round(t.kcal)) : "-", t.kcal ? String(Math.round(t.carbs)) : "-", t.kcal ? String(Math.round(t.protein)) : "-", t.kcal ? String(Math.round(t.fat)) : "-", day ? `${day.water}/${s.goal.water}` : "-"];
      vals.forEach((v, k) => doc.text(v, M + [0, 40, 68, 95, 126, 152][k], y)); y += 6;
    }
    const avg = days7.reduce((a, d2) => { const t = dayTotals(d2); return { k: a.k + t.kcal, p: a.p + t.protein }; }, { k: 0, p: 0 });
    y += 1; para(`Average on logged days: ${Math.round(avg.k / logged)} kcal and ${Math.round(avg.p / logged)} g protein (goal ${s.goal.kcal} kcal, ${s.goal.protein} g protein).`, 9.5, [17, 39, 28]);
    const skipped = days7.reduce((a, d2) => a + MEAL_KEYS.filter((k) => d2?.meals[k]?.skipped).length, 0);
    if (skipped) para(`Meals marked as skipped: ${skipped}.`);
  }

  /* weight log */
  if (s.weightLog.length) {
    h2("Weight log");
    s.weightLog.slice(-8).forEach((w) => row(prettyDate(w.date, { day: "numeric", month: "short", year: "numeric" }), `${w.weightKg} kg · BMI ${w.bmi}`));
  }

  /* footer on every page */
  y += 4; need(40);
  para("Important: these results are estimates for general wellbeing and education. They are not a diagnosis or medical advice. Talk to a doctor or registered dietitian about your own health.", 8.5);
  para("Sources: WHO expert consultation on Asian BMI (Lancet 2004); Mifflin-St Jeor equation; ISSN protein position stand (2017); Tanaka maximal heart rate; US Navy body-fat method; AHA/ACC 2017 blood pressure categories; WHO physical activity guidelines.", 8.5);
  const n = doc.getNumberOfPages();
  for (let i = 1; i <= n; i++) { doc.setPage(i); doc.setFont("helvetica", "normal").setFontSize(8.5).setTextColor(130, 130, 120).text(`SehatPlate · ${location.host}`, M, 290); doc.text(`Page ${i} of ${n}`, W - M, 290, { align: "right" }); }
  return doc;
}
