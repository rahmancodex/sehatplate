import { prettyDate, todayIso } from "../store/useStore";

export interface StepsReportInput { name?: string; steps: number; goal: number; strideCm: number; heightCm: number; weightKg: number; km: number; kcal: number; minutes: number }

/** Landmark distances in Pakistan, for a fun comparison. */
export const LANDMARKS = [
  { name: "Lahore to Islamabad", km: 375 }, { name: "Lahore to Multan", km: 340 }, { name: "Lahore to Karachi", km: 1230 }, { name: "Lahore to Wagah border", km: 28 },
];

export async function buildStepsReport(i: StepsReportInput) {
  const { jsPDF } = await import("jspdf");
  const doc = new jsPDF({ unit: "mm", format: "a4" });
  const W = 210, M = 16, pct = Math.min(100, Math.round((i.steps / i.goal) * 100));
  doc.setFillColor(11, 59, 90).rect(0, 0, W, 46, "F");
  doc.setFillColor(60, 203, 221).circle(W - 20, 6, 24, "F"); doc.setFillColor(200, 241, 105).circle(W - 48, 42, 9, "F");
  doc.setFont("helvetica", "bold").setFontSize(26).setTextColor(255, 255, 255).text("SehatPlate", M, 21);
  doc.setFontSize(13).setTextColor(200, 241, 105).text("Steps & walking report", M, 30);
  doc.setFont("helvetica", "normal").setFontSize(9.5).setTextColor(220, 235, 226).text(`${i.name ? "For " + i.name + " · " : ""}${prettyDate(todayIso(), { day: "numeric", month: "long", year: "numeric" })}`, M, 39);
  let y = 60;
  const h2 = (t: string) => { doc.setFont("helvetica", "bold").setFontSize(14).setTextColor(11, 59, 90).text(t, M, y); doc.setDrawColor(60, 203, 221).setLineWidth(1.2).line(M, y + 2, M + 22, y + 2); y += 10; };
  const row = (k: string, v: string) => { doc.setFont("helvetica", "normal").setFontSize(10.5).setTextColor(95, 109, 100).text(k, M, y); doc.setFont("helvetica", "bold").setTextColor(17, 39, 28).text(v, M + 70, y); y += 6.4; };

  h2("Today");
  doc.setFont("helvetica", "bold").setFontSize(34).setTextColor(17, 39, 28).text(i.steps.toLocaleString("en-US"), M, y + 6); doc.setFontSize(12).text("steps", M + 52, y + 6); y += 14;
  doc.setFillColor(233, 220, 195).roundedRect(M, y, W - 2 * M, 7, 3, 3, "F");
  doc.setFillColor(pct >= 100 ? 27 : 255, pct >= 100 ? 155 : 122, pct >= 100 ? 99 : 89).roundedRect(M, y, Math.max(4, ((W - 2 * M) * pct) / 100), 7, 3, 3, "F");
  y += 13; row("Daily goal", `${i.goal.toLocaleString("en-US")} steps (${pct}% done)`);
  row("Distance", `${i.km.toFixed(2)} km`); row("Time at a brisk walk (5 km/h)", `${i.minutes} min`); row("Energy used", `about ${Math.round(i.kcal)} kcal`);
  row("Your stride", `${Math.round(i.strideCm)} cm (height ${i.heightCm} cm)`); y += 6;

  h2("If you keep this pace");
  const perStep = i.km / Math.max(1, i.steps), kc = i.kcal / Math.max(1, i.steps);
  doc.setFont("helvetica", "bold").setFontSize(10).setTextColor(255, 255, 255).setFillColor(11, 59, 90).rect(M, y - 4.5, W - 2 * M, 7.5, "F");
  ["Period", "Steps", "Distance", "Energy"].forEach((t, k) => doc.text(t, M + 3 + k * 44, y + 0.5)); y += 8;
  ([["1 week", 7], ["1 month (30 days)", 30], ["1 year", 365]] as const).forEach(([lab, d], r) => {
    const st = i.steps * d; if (r % 2 === 0) doc.setFillColor(255, 246, 229).rect(M, y - 4.5, W - 2 * M, 7, "F");
    doc.setFont("helvetica", "normal").setFontSize(10).setTextColor(17, 39, 28);
    [lab, st.toLocaleString("en-US"), (st * perStep).toFixed(0) + " km", Math.round(st * kc).toLocaleString("en-US") + " kcal"].forEach((t, k) => doc.text(t, M + 3 + k * 44, y)); y += 7;
  });
  y += 8; h2("How far is that?");
  const yearKm = i.steps * 365 * perStep;
  LANDMARKS.forEach((l) => row(l.name + ` (${l.km} km)`, yearKm >= l.km ? `reached ${(yearKm / l.km).toFixed(1)}x a year` : `${Math.round((yearKm / l.km) * 100)}% in a year`));
  y += 6; h2("Tips");
  ["Park a bit further away and take the stairs.", "Walk for 10 minutes after each meal. It helps blood sugar too.", "Build up by about 500 steps a day each week, not all at once.", "Around 7,000 to 8,000 steps a day is linked with lower health risk."].forEach((t) => { doc.setFont("helvetica", "normal").setFontSize(10).setTextColor(60, 70, 64).text("• " + t, M, y); y += 6; });
  doc.setFontSize(8).setTextColor(130, 140, 134).text("Estimates only: stride = 0.415 x height (men) or 0.413 (women); walking energy = 0.57 kcal per kg per km. Not medical advice.", M, 286);
  return doc;
}
