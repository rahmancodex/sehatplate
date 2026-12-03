"use client";
import { Area, AreaChart, CartesianGrid, ReferenceLine, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import { ChoiceCards, AnimatedNumber, Btn, Card, Donut, Evidence, Kpi, Legend, Note, PageHead, Seg, toast } from "../components/ui";
import { AgeDial, HeightDial, SexSeg, WeightDial } from "../components/ProfileDials";
import { ShareBar, type ShareData } from "../components/share";
import { calorieTarget } from "../lib/calc";
import { useStore } from "../store/useStore";

const ACT = [{ value: 1.2, icon: "🪑", title: "Mostly sitting", desc: "Desk or study, little exercise" }, { value: 1.375, icon: "🚶", title: "Lightly active", desc: "Walks or exercise 1-3 days a week" }, { value: 1.55, icon: "🏃", title: "Moderately active", desc: "Exercise 3-5 days a week" }, { value: 1.725, icon: "🏋️", title: "Very active", desc: "Hard training 6-7 days a week" }];
const GOALS = [{ value: -0.5, icon: "📉", title: "Lose faster", desc: "0.5 kg a week" }, { value: -0.25, icon: "🌱", title: "Lose slowly", desc: "0.25 kg a week" }, { value: 0, icon: "⚖️", title: "Stay the same", desc: "Keep my weight" }, { value: 0.25, icon: "📈", title: "Gain slowly", desc: "0.25 kg a week" }, { value: 0.5, icon: "💪", title: "Gain faster", desc: "0.5 kg a week" }];

export default function Calories() {
  const { profile: p, setProfile, setGoal, goal } = useStore();
  const age = p.age ?? 20;
  const r = calorieTarget(p.sex, p.weightKg, p.heightCm, age, p.activity, p.goalKgPerWeek);
  const proj = Array.from({ length: 13 }, (_, w) => ({ w: "W" + w, kg: Math.round((p.weightKg + r.effectiveKgPerWeek * w) * 10) / 10 }));
  const share: ShareData = {
    kicker: "My daily calories", big: r.target.toLocaleString("en-US"), unit: "kcal", pill: p.goalKgPerWeek === 0 ? "Maintain weight" : p.goalKgPerWeek < 0 ? "Fat-loss plan" : "Gain plan", pillColor: "#FFC83D",
    line: `Burn about ${Math.round(r.tdee)} kcal a day. Eat ${r.target} to ${p.goalKgPerWeek === 0 ? "stay steady" : "move " + Math.abs(r.effectiveKgPerWeek).toFixed(2) + " kg a week"}.`,
    stats: [["Protein", `${r.protein} g`], ["Carbs", `${r.carbs} g`], ["Fat", `${r.fat} g`], ["Resting (BMR)", `${Math.round(r.bmr)}`]], text: `My daily calorie target is ${r.target} kcal. Work out yours on SehatPlate:`, file: "sehatplate-calories.png",
  };
  return (
    <>
      <PageHead eyebrow="Calorie & macro calculator" title="How much should you" em="eat" after="?" sub="Uses the Mifflin-St Jeor equation, the one most dietitians trust, with a safe minimum so targets never go too low." />
      <div className="grid g2">
        <Card>
          <SexSeg /><AgeDial /><HeightDial /><WeightDial />
          <div className="field"><label className="f">How active are you?</label>
            <ChoiceCards value={p.activity} onChange={(v) => setProfile({ activity: v })} options={ACT} /></div>
          <div className="field"><label className="f">Your goal</label>
            <ChoiceCards value={p.goalKgPerWeek} onChange={(v) => setProfile({ goalKgPerWeek: v })} options={GOALS} /></div>
        </Card>
        <Card i={1}>
          <Donut size={190} parts={[{ v: r.protein * 4, c: "#FF7A59" }, { v: r.carbs * 4, c: "#FFC83D" }, { v: r.fat * 9, c: "#3CCBDD" }]} mid={<AnimatedNumber value={r.target} />} sub="kcal / day" />
          <Legend items={[["#FF7A59", `Protein ${r.protein} g`], ["#FFC83D", `Carbs ${r.carbs} g`], ["#3CCBDD", `Fat ${r.fat} g`]]} />
          <div className="kpis" style={{ marginTop: 14 }}><Kpi value={Math.round(r.bmr)} label="Resting (BMR)" /><Kpi value={Math.round(r.tdee)} label="Burn per day" /><Kpi value={Math.abs(r.effectiveKgPerWeek)} dec={2} label="kg / week" /></div>
          {r.capped && <Note style={{ marginTop: 12 }}>We held your target at a safe minimum of {p.sex === "m" ? 1500 : 1200} kcal. Slower is safer. Please ask a dietitian before eating less.</Note>}
          <ShareBar data={share} extra={<Btn size="sm" variant="ghost" onClick={() => { setGoal({ kcal: r.target, protein: r.protein, carbs: r.carbs, fat: r.fat }); toast("Saved as your diary goal"); }}>Use as diary goal</Btn>} />
        </Card>
      </div>
      <Card i={2} style={{ marginTop: 18 }}>
        <h3>12-week projection</h3>
        <p className="small muted">If you follow the target steadily. Real bodies vary, so treat this as a guide.</p>
        <div className="rec-chart"><ResponsiveContainer>
          <AreaChart data={proj} margin={{ top: 10, right: 10, left: -14, bottom: 0 }}>
            <defs><linearGradient id="pg" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#3CCBDD" stopOpacity={0.7} /><stop offset="1" stopColor="#3CCBDD" stopOpacity={0.05} /></linearGradient></defs>
            <CartesianGrid strokeDasharray="4 4" stroke="#e9dcc3" /><XAxis dataKey="w" tick={{ fontSize: 11, fontWeight: 700 }} interval={2} /><YAxis domain={["dataMin - 1", "dataMax + 1"]} tick={{ fontSize: 11, fontWeight: 700 }} />
            <Tooltip formatter={(v) => `${v} kg`} contentStyle={{ border: "2.5px solid #11271c", borderRadius: 12, fontWeight: 700 }} />
            <ReferenceLine y={p.weightKg} stroke="#FF7A59" strokeDasharray="5 4" />
            <Area type="monotone" dataKey="kg" stroke="#11271c" strokeWidth={3} fill="url(#pg)" />
          </AreaChart></ResponsiveContainer></div>
        <p className="small muted">Current diary goal: <b>{goal.kcal}</b> kcal.</p>
      </Card>
      <Evidence>Mifflin et al., Am J Clin Nutr 1990. 1 kg of body weight ≈ 7,700 kcal. Protein 1.2-1.6 g/kg, fat 25% of calories, the rest carbs.</Evidence>
    </>
  );
}
