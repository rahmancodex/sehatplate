"use client";
import { useEffect, useRef } from "react";
import Link from "next/link";
import { Area, AreaChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import { FileDown, Plus, Trash2 } from "lucide-react";
import { motion } from "framer-motion";
import { Gauge, HwChart, Mascot } from "../components/graphics";
import { AnimatedNumber, Btn, Card, Note, Evidence, PageHead, Rise, Seg, party, toast } from "../components/ui";
import { HeightDial, WeightDial } from "../components/ProfileDials";
import { ShareBar, type ShareData } from "../components/share";
import { CUTOFFS, bmi as calcBmi, bmiCategory, healthyRange, weightDelta } from "../lib/calc";
import { BMI_META, REFERENCES } from "../data/content";
import { prettyDate, todayIso, useStore } from "../store/useStore";

export default function Bmi() {
  const { profile: p, setProfile, weightLog, logWeight, removeWeight } = useStore();
  const b = calcBmi(p.weightKg, p.heightCm), cat = bmiCategory(b, p.cutoff), meta = BMI_META[cat];
  const range = healthyRange(p.heightCm, p.cutoff), delta = weightDelta(p.weightKg, p.heightCm, p.cutoff);
  const [c1, c2] = CUTOFFS[p.cutoff];
  const prev = useRef(cat);
  useEffect(() => { if (prev.current !== cat && cat === "ok") party(70); prev.current = cat; }, [cat]);

  const share: ShareData = {
    kicker: "My BMI", big: b.toFixed(1), pill: meta.name, pillColor: meta.color, line: meta.msg,
    stats: [["Height", `${p.heightCm} cm`], ["Weight", `${p.weightKg} kg`], ["Healthy range", `${range.lo}-${range.hi} kg`], ["Cut-offs", p.cutoff === "asia" ? "South Asian" : "WHO"]],
    text: `My BMI is ${b.toFixed(1)} (${meta.name}). Check yours on SehatPlate:`, file: "sehatplate-bmi.png",
  };
  const chart = weightLog.map((w) => ({ d: prettyDate(w.date, { day: "numeric", month: "short" }), kg: w.weightKg, bmi: w.bmi }));

  return (
    <>
      <PageHead eyebrow="Free · no sign-up" title="Check your" em="BMI" after=" in 10 seconds" sub="Drag the sliders and watch it move. Made for Pakistan with South Asian cut-offs, plus the standard WHO view." />
      <div className="selchip" style={{ marginBottom: 14 }}>
        {([["/protein", "💪 Protein"], ["/calories", "🔥 Calories"], ["/mealplan", "🥘 Meal plan"], ["/water", "💧 Water"], ["/body", "📏 Body"], ["/sleep", "😴 Sleep"], ["/steps", "👟 Steps"], ["/habits", "✅ Habits"], ["/mind", "🧠 Mind"], ["/report", "📄 Report"]] as const).map(([h, t]) => <Link key={h} href={h} className="chip">{t}</Link>)}
      </div>
      <div className="grid bmi-grid">
        <Card className="gauge-card" style={{ order: 0 }}>
          <div className="blobby b1" /><div className="blobby b2" />
          <Gauge bmi={b} cutoff={p.cutoff} />
          <div className="bmi-num"><AnimatedNumber value={b} decimals={1} spring /></div>
          <div className="bmi-lbl">Your BMI</div>
          <motion.div key={cat} className="catpill" style={{ background: meta.color }} initial={{ scale: 0.7 }} animate={{ scale: 1 }} transition={{ type: "spring", stiffness: 400, damping: 12 }}>{meta.name}</motion.div>
          <div className="cut-toggle"><Seg value={p.cutoff} onChange={(v) => setProfile({ cutoff: v })} options={[{ value: "asia", label: "South Asian" }, { value: "who", label: "WHO standard" }]} /></div>
          <div className="mascot-row"><Mascot mood={meta.mood === "cheer" ? "cheer" : meta.mood} /><div className="bubble">{meta.msg}</div></div>
        </Card>
        <Card i={1}>
          <HeightDial /><WeightDial />
          <div className="statrow">
            <div className="stat"><b>{range.lo}-{range.hi} kg</b><span>Healthy for your height</span></div>
            <div className="stat"><b>{delta.dir === "ok" ? "In range" : `${delta.dir === "lose" ? "-" : "+"}${delta.kg} kg`}</b><span>{delta.dir === "ok" ? "Nice work" : "To reach healthy range"}</span></div>
          </div>
          <ShareBar data={share} extra={<Link href="/report" className="btn ghost sm"><FileDown size={16} /> PDF report</Link>} />
        </Card>
      </div>

      <div className="grid g2" style={{ marginTop: 18 }}>
        <Card i={0} className="chart"><h3>Where you sit</h3><p className="small muted" style={{ marginBottom: 8 }}>Coloured bands show the BMI zones for your height and weight.</p><HwChart h={p.heightCm} w={p.weightKg} cutoff={p.cutoff} /></Card>
        <Card i={1}>
          <h3>What to do next</h3>
          {meta.tips.map(([e, t]) => <div className="tipli" key={t}><i style={{ background: meta.color }}>{e}</i><span>{t}</span></div>)}
        </Card>
      </div>

      <Rise i={1} style={{ marginTop: 18 }}>
        <Card>
          <div className="row" style={{ marginBottom: 6 }}><h3 style={{ margin: 0 }}>My progress</h3>
            <Btn variant="li" size="sm" style={{ flex: "none" }} onClick={() => { logWeight(todayIso()); toast("Saved today's weight"); }}><Plus size={16} /> Log today</Btn></div>
          {chart.length < 2 ? <p className="small muted">Log your weight on different days to see a chart. Saved on this phone only.</p> : (
            <div className="rec-chart"><ResponsiveContainer>
              <AreaChart data={chart} margin={{ top: 10, right: 10, left: -18, bottom: 0 }}>
                <defs><linearGradient id="wg" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stopColor="#C8F169" stopOpacity={0.9} /><stop offset="100%" stopColor="#C8F169" stopOpacity={0.1} /></linearGradient></defs>
                <CartesianGrid strokeDasharray="4 4" stroke="#e9dcc3" /><XAxis dataKey="d" tick={{ fontSize: 11, fontWeight: 700 }} /><YAxis domain={["dataMin - 2", "dataMax + 2"]} tick={{ fontSize: 11, fontWeight: 700 }} />
                <Tooltip contentStyle={{ border: "2.5px solid #11271c", borderRadius: 12, fontWeight: 700 }} />
                <Area type="monotone" dataKey="kg" name="Weight (kg)" stroke="#11271c" strokeWidth={3} fill="url(#wg)" dot={{ r: 4, fill: "#FF7A59", stroke: "#11271c", strokeWidth: 2 }} />
              </AreaChart></ResponsiveContainer></div>)}
          {weightLog.length > 0 && <ul className="tlist" style={{ marginTop: 8 }}>{[...weightLog].reverse().slice(0, 5).map((w) => (
            <li key={w.date}><span>{prettyDate(w.date, { day: "numeric", month: "short" })}</span><span><b>{w.weightKg}</b> kg · BMI {w.bmi}</span>
              <button aria-label="Delete entry" className="iconbtn" onClick={() => removeWeight(w.date)}><Trash2 size={16} /></button></li>))}</ul>}
        </Card>
      </Rise>

      <Rise i={2} style={{ marginTop: 18 }}>
        <Note>Why two cut-offs? Studies show South Asians carry more body fat at the same BMI, so WHO experts suggest acting from <b>{CUTOFFS.asia[0]}</b> instead of 25. You are seeing <b>{c1}</b> and <b>{c2}</b> as your overweight and obese lines.</Note>
        <Evidence>BMI is a screening tool. It can't tell muscle from fat, so also check your waist on the Body page. Sources: {REFERENCES[0].label}.</Evidence>
      </Rise>
    </>
  );
}
