import { describe, expect, it } from "vitest";
import { bmi, bmiCategory, healthyRange, calorieTarget, navyBodyFat, bpCategory, bedtimes, hrZones, healthScore, minutesToBurn, proteinCombos, whtrCategory } from "./calc";

describe("calc", () => {
  it("computes BMI and categories with both cut-off sets", () => {
    expect(bmi(70, 170)).toBeCloseTo(24.22, 1);
    expect(bmiCategory(24.2, "asia")).toBe("over");
    expect(bmiCategory(24.2, "who")).toBe("ok");
    expect(bmiCategory(17, "who")).toBe("under");
    expect(bmiCategory(31, "who")).toBe("obese");
  });
  it("healthy range is inside the healthy BMI band", () => {
    const { lo, hi } = healthyRange(170, "asia");
    expect(bmi(lo, 170)).toBeGreaterThanOrEqual(18.5);
    expect(bmi(hi, 170)).toBeLessThan(23);
  });
  it("calorie target respects the safe floor and macro maths", () => {
    const r = calorieTarget("f", 50, 155, 25, 1.2, -0.75);
    expect(r.target).toBeGreaterThanOrEqual(1200);
    const m = calorieTarget("m", 80, 178, 22, 1.375, 0);
    expect(m.protein * 4 + m.carbs * 4 + m.fat * 9).toBeGreaterThan(m.target - 15);
    expect(m.protein * 4 + m.carbs * 4 + m.fat * 9).toBeLessThan(m.target + 15);
  });
  it("navy body fat is plausible", () => {
    expect(navyBodyFat("m", 175, 38, 85, 0)).toBeGreaterThan(10);
    expect(navyBodyFat("m", 175, 38, 85, 0)).toBeLessThan(25);
  });
  it("BP categories", () => {
    expect(bpCategory(115, 75)).toBe("normal");
    expect(bpCategory(125, 78)).toBe("elevated");
    expect(bpCategory(135, 85)).toBe("stage1");
    expect(bpCategory(150, 95)).toBe("stage2");
    expect(bpCategory(190, 100)).toBe("crisis");
  });
  it("sleep cycles land on whole cycles", () => {
    const b = bedtimes(6 * 60);
    expect(b[0].cycles).toBe(6);
    expect((6 * 60 - b[0].at - 15 + 1440) % 1440).toBe(540);
  });
  it("heart zones are ordered and bounded by max HR", () => {
    const z = hrZones(20, 65);
    expect(z[0].from).toBeLessThan(z[4].to);
    expect(z[4].to).toBe(194);
  });
  it("health score averages answered axes only", () => {
    const s = healthScore({ bmi: 21, cutoff: "asia", sleepHours: 8 });
    expect(s.answered).toBe(2);
    expect(s.total).toBe(100);
  });
  it("burn minutes", () => expect(Math.round(minutesToBurn(560, 3.5, 70))).toBe(137));
  it("protein combos hit the target window", () => {
    const pool = [1, 2, 3, 4, 5, 6].map((n) => ({ id: "f" + n, protein: n * 4, kcal: n * 50, group: "g" + n }));
    for (const c of proteinCombos(pool, 30)) { expect(c.protein).toBeGreaterThanOrEqual(28); expect(c.protein).toBeLessThanOrEqual(33); }
  });
  it("waist-to-height", () => { expect(whtrCategory(0.48)).toBe("ok"); expect(whtrCategory(0.65)).toBe("high"); });
});

import { idealWeights, idrs, stepsToKm, strideCm } from "./calc";
describe("v3 additions", () => {
  it("Devine for 170 cm male is about 66 kg", () => { expect(idealWeights("m", 170)[0].kg).toBeCloseTo(65.9, 0); });
  it("IDRS adds up and classifies", () => { expect(idrs("m", 40, 95, 20, 10)).toEqual({ score: 60, level: "high" }); expect(idrs("f", 25, 70, 0, 0).level).toBe("low"); });
  it("steps to km", () => { expect(stepsToKm(10000, strideCm("m", 170))).toBeCloseTo(7.06, 1); });
});

import { leanMass, bsa, bri, goalDate, oneRepMax, fmtPace, racePredict } from "./calc";
describe("v4 additions", () => {
  it("lean mass and BSA", () => { expect(leanMass("m", 80, 175)).toBeCloseTo(60.1, 0); expect(bsa(70, 175)).toBeCloseTo(1.84, 1); });
  it("BRI rises with waist", () => { expect(bri(100, 170)).toBeGreaterThan(bri(75, 170)); });
  it("goal date", () => { expect(goalDate(80, 70, -0.5)?.weeks).toBe(20); expect(goalDate(80, 90, -0.5)).toBeNull(); });
  it("1RM, pace and 10k prediction", () => { expect(oneRepMax(100, 5)).toBeCloseTo(116.7, 1); expect(fmtPace(5.5)).toBe("5:30"); expect(racePredict(5, 25, 10)).toBeGreaterThan(50); });
});
