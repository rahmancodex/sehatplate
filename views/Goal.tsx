"use client";
import { Area, AreaChart, CartesianGrid, ReferenceLine, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import { AnimatedNumber, Card, Dial, Evidence, Note, PageHead, Seg } from "../components/ui";
import { WeightDial } from "../components/ProfileDials";
import { ShareBar, type ShareData } from "../components/share";
import { useStorage } from "../lib/useStorage";
import { goalDate, KCAL_PER_KG } from "../lib/calc";
import { useStore } from "../store/useStore";

export default function Goal() {
  const { profile: p } = useStore();
  const [g, setG] = useStorage("sehatplate.goal", { kg: 0, rate: 0.5 });
  const target = g.kg || Math.max(40, Math.round(p.weightKg - 5));
  const dir = target < p.weightKg ? -1 : 1, rate = dir * g.rate;
  const r = goalDate(p.weightKg, target, rate);
  const total = Math.abs(target - p.weightKg), kcalDay = Math.round((g.rate * KCAL_PER_KG) / 7);
  const fast = g.rate > p.weightKg * 0.01;
  const data = r ? Array.from({ length: Math.min(r.weeks, 52) + 1 }, (_, w) => ({ w: "W" + w, kg: Math.round((p.weightKg + rate * w) * 10) / 10 })) : [];
  const dstr = r ? r.date.toLocaleDateString("en-GB", { day: "numeric", month: "long", year: "numeric" }) : "";
  const share: ShareData = { kicker: "My weight goal", big: String(target), unit: "kg", pill: r ? `by ${r.date.toLocaleDateString("en-GB", { month: "short", year: "numeric" })}` : "Set a goal", pillColor: "#C8F169", line: r ? `${total.toFixed(0)} kg to ${dir < 0 ? "lose" : "gain"} at ${g.rate} kg a week.` : "Choose a goal weight.", stats: [["Now", `${p.weightKg} kg`], ["Weeks", String(r?.weeks ?? 0)], ["Per week", `${g.rate} kg`], ["Daily change", `${kcalDay} kcal`]], text: `My goal: ${target} kg${r ? " by " + dstr : ""}. Plan yours on SehatPlate:`, file: "sehatplate-goal.png", theme: "green", emoji: "🎯" };
  return (
    <>
      <PageHead eyebrow="Goal planner" title="When will I reach my" em="goal?" sub="Pick a goal weight and a safe weekly pace to get your target date and a week-by-week path." />
      <div className="grid g2">
        <Card>
          <WeightDial />
          <Dial label="Goal weight" unit="kg" min={30} max={200} step={0.5} value={target} onChange={(v) => setG({ ...g, kg: Math.round(v * 2) / 2 })} />
          <div className="field"><label className="f">Pace per week</label><Seg full value={g.rate} onChange={(v) => setG({ ...g, rate: v })} options={[{ value: 0.25, label: "0.25" }, { value: 0.5, label: "0.5" }, { value: 0.75, label: "0.75" }, { value: 1, label: "1 kg" }]} /></div>
          {fast && <Note>That pace is faster than 1% of your body weight a week. Slower is safer and easier to keep.</Note>}
        </Card>
        <Card i={1} style={{ textAlign: "center" }}>
          {r ? <><div className="small muted">You can reach {target} kg around</div><div className="resbig" style={{ fontSize: "clamp(30px,8vw,44px)", margin: "6px 0" }}>{dstr}</div>
            <div className="kpis"><div className="kpi"><b><AnimatedNumber value={r.weeks} /></b><span>weeks</span></div><div className="kpi"><b><AnimatedNumber value={total} decimals={1} /></b><span>kg to {dir < 0 ? "lose" : "gain"}</span></div><div className="kpi"><b>{kcalDay}</b><span>kcal / day {dir < 0 ? "less" : "more"}</span></div></div>
            <ShareBar data={share} /></> : <p className="muted">Your goal weight is the same as today. Move the goal slider.</p>}
        </Card>
      </div>
      {r && <Card i={2} style={{ marginTop: 18 }}><h3>Your path</h3><div className="rec-chart"><ResponsiveContainer>
        <AreaChart data={data} margin={{ top: 10, right: 10, left: -14, bottom: 0 }}><defs><linearGradient id="gg" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#C8F169" stopOpacity={0.8} /><stop offset="1" stopColor="#C8F169" stopOpacity={0.05} /></linearGradient></defs>
          <CartesianGrid strokeDasharray="4 4" stroke="#e9dcc3" /><XAxis dataKey="w" tick={{ fontSize: 11, fontWeight: 700 }} interval={Math.max(0, Math.floor(data.length / 6))} /><YAxis domain={["dataMin - 1", "dataMax + 1"]} tick={{ fontSize: 11, fontWeight: 700 }} />
          <Tooltip formatter={(v) => `${v} kg`} contentStyle={{ border: "2.5px solid #11271c", borderRadius: 12, fontWeight: 700 }} /><ReferenceLine y={target} stroke="#FF7A59" strokeDasharray="5 4" />
          <Area type="monotone" dataKey="kg" stroke="#11271c" strokeWidth={3} fill="url(#gg)" /></AreaChart></ResponsiveContainer></div></Card>}
      <Evidence>1 kg of body weight ≈ 7,700 kcal. A pace of 0.25 to 0.5 kg a week is widely recommended for steady, lasting change. Real progress is not a straight line.</Evidence>
    </>
  );
}
