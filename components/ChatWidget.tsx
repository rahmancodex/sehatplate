"use client";
import { useEffect, useRef, useState, type ReactNode } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { Bot, Download, FileDown, RotateCcw, Send, X } from "lucide-react";
import { ShareBar, type ShareData } from "./share";
import { toast, party } from "./ui";
import { bmi as calcBmi, bmiCategory, calorieTarget, healthyRange, waterLitres, glassesFor, CUTOFFS } from "../lib/calc";
import { BMI_META } from "../data/content";
import { buildReport } from "../lib/report";
import { useStore } from "../store/useStore";

type Lang = "en" | "ur";
type A = { name?: string; age?: number; sex?: "m" | "f"; heightCm?: number; weightKg?: number; activity?: number; goal?: number; waist?: number | null; sleep?: number | null };
interface Msg { from: "bot" | "me"; text?: string; node?: ReactNode }
interface Step { key: keyof A; q: Record<Lang, string>; kind: "text" | "num" | "choice" | "optnum"; choices?: { label: Record<Lang, string>; value: number | string }[]; parse?: (s: string) => unknown | null; err?: Record<Lang, string> }

const num = (s: string) => { const m = s.replace(",", ".").match(/\d+(\.\d+)?/); return m ? parseFloat(m[0]) : NaN; };
const parseHeight = (s: string) => {
  const t = s.toLowerCase().replace(/[’`"]/g, "'");
  const ft = t.match(/^\s*(\d)\s*(?:'|ft|feet|foot|\.|-|\s)\s*(\d{1,2})?\s*(?:in|inch|inches|")?\s*$/);
  if (ft && !/cm/.test(t)) { const cm = (parseInt(ft[1]) * 12 + parseInt(ft[2] || "0")) * 2.54; if (cm >= 120 && cm <= 230) return Math.round(cm); }
  const n = num(t); if (/cm/.test(t) || n >= 100) return n >= 100 && n <= 230 ? Math.round(n) : null;
  return null;
};
const parseWeight = (s: string) => { const n = num(s); if (Number.isNaN(n)) return null; const kg = /lb|pound/i.test(s) ? n / 2.20462 : n; return kg >= 25 && kg <= 250 ? Math.round(kg * 10) / 10 : null; };

const STEPS: Step[] = [
  { key: "name", kind: "text", q: { en: "What should I call you?", ur: "Aap ka naam kya hai?" }, parse: (s) => (s.trim().length >= 1 ? s.trim().slice(0, 30) : null), err: { en: "Please type your name.", ur: "Apna naam likhein." } },
  { key: "age", kind: "num", q: { en: "How old are you?", ur: "Aap ki umar kitni hai?" }, parse: (s) => { const n = num(s); return n >= 10 && n <= 90 ? Math.round(n) : null; }, err: { en: "Type an age between 10 and 90.", ur: "10 se 90 ke beech umar likhein." } },
  { key: "sex", kind: "choice", q: { en: "Male or female? (needed for the formulas)", ur: "Male ya female? (formulas ke liye zaroori hai)" }, choices: [{ label: { en: "Male", ur: "Male" }, value: "m" }, { label: { en: "Female", ur: "Female" }, value: "f" }] },
  { key: "heightCm", kind: "num", q: { en: "Your height? Like 170 cm or 5'8", ur: "Qad kitna hai? Jaise 170 cm ya 5'8" }, parse: parseHeight, err: { en: "I couldn't read that. Try 170 or 5'8.", ur: "Samajh nahi aaya. 170 ya 5'8 likhein." } },
  { key: "weightKg", kind: "num", q: { en: "Your weight? Like 72 kg or 160 lb", ur: "Wazan kitna hai? Jaise 72 kg ya 160 lb" }, parse: parseWeight, err: { en: "Try something like 72 or 160 lb.", ur: "72 ya 160 lb likhein." } },
  { key: "activity", kind: "choice", q: { en: "How active are you?", ur: "Aap kitne active hain?" }, choices: [{ label: { en: "Mostly sitting", ur: "Zyada baithna" }, value: 1.2 }, { label: { en: "Light walks", ur: "Halki walk" }, value: 1.375 }, { label: { en: "Exercise 3-5 days", ur: "Hafte mein 3-5 din exercise" }, value: 1.55 }, { label: { en: "Very active", ur: "Bohat active" }, value: 1.725 }] },
  { key: "goal", kind: "choice", q: { en: "What is your goal?", ur: "Aap ka goal kya hai?" }, choices: [{ label: { en: "Lose weight", ur: "Wazan kam" }, value: -0.5 }, { label: { en: "Stay the same", ur: "Wazan barqarar" }, value: 0 }, { label: { en: "Gain weight", ur: "Wazan barhana" }, value: 0.25 }] },
  { key: "waist", kind: "optnum", q: { en: "Waist size in cm? (belly button level, or Skip)", ur: "Kamar kitni hai cm mein? (ya Skip karein)" }, parse: (s) => { const n = num(s); return n >= 50 && n <= 160 ? Math.round(n) : null; }, err: { en: "Type cm like 85, or tap Skip.", ur: "85 jaisa likhein ya Skip dabayein." } },
  { key: "sleep", kind: "optnum", q: { en: "Hours of sleep a night? (or Skip)", ur: "Raat ko kitne ghante sote hain? (ya Skip)" }, parse: (s) => { const n = num(s); return n >= 2 && n <= 14 ? n : null; }, err: { en: "Type hours like 7, or tap Skip.", ur: "7 jaisa likhein ya Skip dabayein." } },
];

const T = {
  hi: { en: "Hi! I'm Sehat Buddy 👋 I'll ask a few quick questions and make your health report. You can download it as a PDF or picture.", ur: "Assalam o Alaikum! Main Sehat Buddy hoon 👋 Chand sawal poochhunga aur aap ki health report banaunga. PDF ya picture mein download kar sakte hain." },
  skip: { en: "Skip", ur: "Skip" }, ph: { en: "Type here…", ur: "Yahan likhein…" }, send: { en: "Send", ur: "Bhejein" },
  done: { en: "All done! Here is your report 👇", ur: "Ho gaya! Ye hai aap ki report 👇" },
  ask: { en: "You can now ask me things like “how much protein?”, “weight loss tips” or “how much water?”", ur: "Ab aap pooch sakte hain jaise “protein kitna?”, “wazan kam kaise?” ya “paani kitna?”" },
  title: { en: "Sehat Buddy", ur: "Sehat Buddy" }, restart: { en: "Start again", ur: "Dobara shuru" },
  unknown: { en: "I'm not sure about that one. Try the Protein, Calories or Water tools, or ask a doctor or dietitian.", ur: "Is ka mujhe pakka nahi pata. Protein, Calories ya Water tools dekhein, ya doctor/dietitian se poochein." },
  danger: { en: "I'm sorry you're going through this. Please talk to a doctor or someone you trust right now, and if you are in danger, go to the nearest emergency room.", ur: "Mujhe afsos hai. Foran kisi doctor ya apne bharose ke insaan se baat karein, aur khatra ho to qareebi emergency jayein." },
  tools: { en: "Open full tools", ur: "Saare tools dekhein" }, apply: { en: "Save to my profile", ur: "Profile mein save karein" }, saved: { en: "Saved. All tools now use your numbers.", ur: "Save ho gaya. Ab saare tools aap ke numbers use karenge." },
};

const QA: { k: RegExp; en: string; ur: string }[] = [
  { k: /(chest pain|suicide|kill myself|self.?harm|khud ?kushi|marna chahta|marna chahti)/i, en: "DANGER", ur: "DANGER" },
  { k: /protein/i, en: "Most adults need 0.8 g per kg a day, and 1.2 to 1.6 g per kg if you train. Eggs, daal, chicken, dahi and paneer all help. Try the Protein planner.", ur: "Aam tor par 0.8 g per kg roz, aur gym karne walon ko 1.2-1.6 g per kg. Anday, daal, chicken, dahi aur paneer madadgar hain. Protein planner dekhein." },
  { k: /(lose|weight loss|fat loss|slim|wazan kam|motapa|mota|patla)/i, en: "Aim to lose 0.25 to 0.5 kg a week: eat about 300 to 500 kcal less than you burn, cut sugary drinks and fried food, walk daily and get 7 hours of sleep. Crash diets backfire.", ur: "Hafte mein 0.25-0.5 kg kam karna behtar hai: roz 300-500 kcal kam khayein, meethay drinks aur tali cheezein kam karein, roz walk karein aur 7 ghante soyein. Crash diet se bachein." },
  { k: /(gain|bulk|muscle|wazan barh|dubla)/i, en: "To gain, eat about 300 kcal more than you burn, eat protein at every meal, and lift weights 3 times a week. Milk, banana shakes, peanuts and eggs are easy desi options.", ur: "Wazan barhane ke liye roz 300 kcal zyada khayein, har meal mein protein lein aur hafte mein 3 din weights karein. Doodh, banana shake, moongphali aur anday achay hain." },
  { k: /(water|paani|pani|hydrat)/i, en: "A simple rule is about 33 ml per kg of body weight a day, more in summer or exercise. Use the Water tool for your number.", ur: "Aasan rule: har kg wazan par 33 ml paani roz, garmi ya exercise mein zyada. Apna number Water tool mein dekhein." },
  { k: /(sleep|neend|so nahi|insomnia)/i, en: "Adults need 7 to 9 hours. Keep a fixed bedtime, stop screens 30 minutes before bed and avoid chai late at night. The Sleep calculator helps.", ur: "Baalig ko 7-9 ghante neend chahiye. Sone ka waqt fixed rakhein, sone se 30 minute pehle screen band karein aur raat ko chai se bachein. Sleep calculator dekhein." },
  { k: /(sugar|meetha|cheeni|sweet|cola|pepsi)/i, en: "Keep free sugar under about 25 g a day. One cola can has around 10 teaspoons. Swap for water, plain lassi or unsweetened chai.", ur: "Cheeni roz 25 g se kam rakhein. Ek cola can mein taqreeban 10 chamach cheeni hoti hai. Paani, sada lassi ya beena cheeni ki chai lein." },
  { k: /(bmi)/i, en: "BMI = weight in kg divided by height in metres squared. For South Asians, 23 or more is overweight and 27.5 or more is obese. Check the home page.", ur: "BMI = wazan (kg) ÷ qad (meter) ka square. South Asians mein 23 se upar overweight aur 27.5 se upar obese hota hai. Home page dekhein." },
  { k: /(calorie|kcal)/i, en: "Your daily calories depend on age, size and activity. The Calories tool uses the Mifflin-St Jeor formula for your target.", ur: "Roz ki calories umar, jism aur activity par hoti hain. Calories tool Mifflin-St Jeor se aap ka target nikalta hai." },
  { k: /(walk|step|exercise|gym|workout)/i, en: "Aim for 150 minutes a week of brisk activity, or around 7,000 to 8,000 steps a day. Start small and add a little each week.", ur: "Hafte mein 150 minute tez activity ya roz 7,000-8,000 qadam ka ghayat rakhein. Chhoti shuruaat karein aur hafte ba hafte barhayein." },
  { k: /(breakfast|nashta|naashta)/i, en: "A protein breakfast keeps you full: 2 boiled eggs with a roti, or daal and dahi. Skipping is okay if you don't overeat later.", ur: "Protein wala nashta pait bhara rakhta hai: 2 ubalay anday aur roti, ya daal aur dahi. Nashta chorna theek hai agar baad mein zyada na khayein." },
  { k: /(diabet|sugar level|shugar)/i, en: "South Asians face higher diabetes risk. Keep your waist in range, walk daily and get a blood sugar test. Try the Diabetes risk tool.", ur: "South Asians mein diabetes ka khatra zyada hai. Kamar qaabu mein rakhein, roz walk karein aur sugar test karwayein. Diabetes risk tool dekhein." },
  { k: /(stress|tension|anxiety|pareshan|ghabra)/i, en: "Try the Breathing circle in Mind, a short walk, and talk to someone you trust. If it lasts weeks, see a doctor or counsellor.", ur: "Mind mein Breathing circle try karein, thori walk karein aur kisi se baat karein. Agar hafton rahe to doctor ya counsellor se milein." },
];

export default function ChatWidget() {
  const [open, setOpen] = useState(false);
  const [lang, setLang] = useState<Lang>("en");
  const [msgs, setMsgs] = useState<Msg[]>([]);
  const [i, setI] = useState(0);
  const [ans, setAns] = useState<A>({});
  const [txt, setTxt] = useState("");
  const [typing, setTyping] = useState(false);
  const end = useRef<HTMLDivElement>(null);
  const started = useRef(false);
  const l = lang;

  const botSay = (m: Msg, delay = 450) => { setTyping(true); return new Promise<void>((res) => setTimeout(() => { setMsgs((x) => [...x, m]); setTyping(false); res(); }, delay)); };
  useEffect(() => { end.current?.scrollIntoView({ behavior: "smooth", block: "end" }); }, [msgs, typing, open]);
  useEffect(() => { if (open && !started.current) { started.current = true; botSay({ from: "bot", text: T.hi[l] }, 200).then(() => botSay({ from: "bot", text: STEPS[0].q[l] }, 500)); } }); // eslint-disable-line react-hooks/exhaustive-deps

  const restart = () => { started.current = false; setMsgs([]); setI(0); setAns({}); setTxt(""); setTimeout(() => { started.current = true; botSay({ from: "bot", text: T.hi[l] }, 200).then(() => botSay({ from: "bot", text: STEPS[0].q[l] }, 500)); }, 50); };

  const finish = async (a: A) => {
    const b = calcBmi(a.weightKg!, a.heightCm!), cat = bmiCategory(b, "asia"), meta = BMI_META[cat], hr = healthyRange(a.heightCm!, "asia");
    const c = calorieTarget(a.sex!, a.weightKg!, a.heightCm!, a.age!, a.activity!, a.goal!), wl = waterLitres(a.weightKg!, 0.2, false);
    await botSay({ from: "bot", text: T.done[l] }, 700);
    await botSay({ from: "bot", node: <ReportCard a={a} b={b} meta={meta} hr={hr} c={c} wl={wl} lang={l} /> }, 400);
    party(60); await botSay({ from: "bot", text: T.ask[l] }, 600);
  };

  const advance = async (value: unknown, shown: string) => {
    const step = STEPS[i], next = { ...ans, [step.key]: value } as A;
    setAns(next); setMsgs((x) => [...x, { from: "me", text: shown }]); setTxt("");
    if (i + 1 < STEPS.length) { setI(i + 1); await botSay({ from: "bot", text: STEPS[i + 1].q[l] }); } else { setI(i + 1); await finish(next); }
  };
  const submit = async () => {
    const t = txt.trim(); if (!t || typing) return;
    if (i >= STEPS.length) { // free Q&A
      setMsgs((x) => [...x, { from: "me", text: t }]); setTxt("");
      const hit = QA.find((q) => q.k.test(t));
      await botSay({ from: "bot", text: hit ? (hit.en === "DANGER" ? T.danger[l] : hit[l === "en" ? "en" : "ur"]) : T.unknown[l] }, 600); return;
    }
    const s = STEPS[i], v = s.parse ? s.parse(t) : t;
    if (v == null) { setMsgs((x) => [...x, { from: "me", text: t }]); setTxt(""); await botSay({ from: "bot", text: s.err?.[l] ?? "?" }, 350); return; }
    await advance(v, t);
  };
  const step = STEPS[i];
  return (
    <>
      <motion.button className="chatfab" aria-label="Open Sehat Buddy chat" onClick={() => setOpen(true)} initial={{ scale: 0 }} animate={{ scale: open ? 0 : 1 }} whileHover={{ scale: 1.08 }} whileTap={{ scale: 0.92 }} transition={{ type: "spring", stiffness: 300, damping: 18 }}>
        <Bot size={26} /><span className="chatdot" />
      </motion.button>
      <AnimatePresence>
        {open && (
          <motion.div className="chatwin" role="dialog" aria-label="Sehat Buddy" initial={{ opacity: 0, y: 40, scale: 0.96 }} animate={{ opacity: 1, y: 0, scale: 1 }} exit={{ opacity: 0, y: 40, scale: 0.96 }} transition={{ type: "spring", stiffness: 320, damping: 28 }}>
            <div className="chathd">
              <div className="chatav"><Bot size={20} /></div>
              <div style={{ flex: 1, minWidth: 0, lineHeight: 1.1 }}><b>{T.title[l]}</b><div className="xs" style={{ opacity: 0.75, whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>{lang === "en" ? "Health report helper" : "Health report helper"}</div></div>
              <button className="chatlang" onClick={() => setLang(l === "en" ? "ur" : "en")} aria-label="Change language">{l === "en" ? "Roman Urdu" : "English"}</button>
              <button className="chatx" onClick={restart} aria-label={T.restart[l]} title={T.restart[l]}><RotateCcw size={16} /></button>
              <button className="chatx" onClick={() => setOpen(false)} aria-label="Close chat"><X size={18} /></button>
            </div>
            <div className="chatbody">
              {msgs.map((m, k) => <motion.div key={k} className={"msg " + m.from} initial={{ opacity: 0, y: 10, scale: 0.97 }} animate={{ opacity: 1, y: 0, scale: 1 }}>{m.node ?? m.text}</motion.div>)}
              {typing && <div className="msg bot typing"><i /><i /><i /></div>}
              <div ref={end} />
            </div>
            {step?.kind === "choice" && !typing && i < STEPS.length && <div className="chatq">{step.choices!.map((c) => <button key={String(c.value)} className="chip" onClick={() => advance(c.value, c.label[l])}>{c.label[l]}</button>)}</div>}
            {step?.kind === "optnum" && !typing && i < STEPS.length && <div className="chatq"><button className="chip" onClick={() => advance(null, T.skip[l])}>{T.skip[l]}</button></div>}
            <form className="chatin" onSubmit={(e) => { e.preventDefault(); submit(); }}>
              <input value={txt} onChange={(e) => setTxt(e.target.value)} placeholder={T.ph[l]} aria-label="Message" disabled={step?.kind === "choice" && i < STEPS.length} />
              <button type="submit" aria-label={T.send[l]} disabled={!txt.trim() || typing}><Send size={18} /></button>
            </form>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}

function ReportCard({ a, b, meta, hr, c, wl, lang }: { a: A; b: number; meta: (typeof BMI_META)["ok"]; hr: { lo: number; hi: number }; c: ReturnType<typeof calorieTarget>; wl: number; lang: Lang }) {
  const { setProfile } = useStore();
  const [busy, setBusy] = useState(false);
  const l = lang, [c1, c2] = CUTOFFS.asia;
  const apply = () => setProfile({ name: a.name, age: a.age, sex: a.sex, heightCm: a.heightCm, weightKg: a.weightKg, activity: a.activity, goalKgPerWeek: a.goal, cutoff: "asia", ...(a.waist ? { waistCm: a.waist } : {}), ...(a.sleep ? { sleepHours: a.sleep } : {}) });
  const pdf = async () => { setBusy(true); try { apply(); const d = await buildReport(useStore.getState(), { name: a.name }); d.save(`SehatPlate-report-${(a.name || "me").replace(/\W+/g, "-")}.pdf`); toast(l === "en" ? "Report downloaded" : "Report download ho gayi"); party(50); } catch { toast("Couldn't build the PDF here"); } finally { setBusy(false); } };
  const share: ShareData = { kicker: `${a.name}'s health report`, big: b.toFixed(1), unit: "BMI", pill: meta.name, pillColor: meta.color, line: meta.msg, stats: [["Calories / day", String(c.target)], ["Protein / day", `${c.protein} g`], ["Water / day", `${wl.toFixed(1)} L`], ["Healthy weight", `${hr.lo}-${hr.hi} kg`]], text: `My SehatPlate health report: BMI ${b.toFixed(1)} (${meta.name}). Make yours:`, file: "sehatplate-chat-report.png" };
  const rows: [string, string][] = [[l === "en" ? "BMI" : "BMI", `${b.toFixed(1)} · ${meta.name}`], [l === "en" ? "Healthy weight" : "Sehatmand wazan", `${hr.lo}-${hr.hi} kg`], [l === "en" ? "Calories a day" : "Roz ki calories", `${c.target} kcal`], [l === "en" ? "Protein / carbs / fat" : "Protein / carbs / fat", `${c.protein} / ${c.carbs} / ${c.fat} g`], [l === "en" ? "Water a day" : "Roz ka paani", `${wl.toFixed(1)} L (${glassesFor(wl)} ${l === "en" ? "glasses" : "glass"})`]];
  if (a.waist) rows.push([l === "en" ? "Waist ÷ height" : "Kamar ÷ qad", (a.waist / a.heightCm!).toFixed(2)]);
  return (
    <div className="chatreport">
      <b style={{ font: '800 17px "Bricolage Grotesque"' }}>{a.name} · {meta.name}</b>
      {rows.map(([k, v]) => <div className="rr" key={k}><span>{k}</span><b>{v}</b></div>)}
      <p className="xs" style={{ margin: "8px 0 4px" }}>{meta.msg}</p>
      <p className="xs muted">{l === "en" ? `South Asian cut-offs (${c1} / ${c2}). Estimates only, not medical advice.` : `South Asian cut-offs (${c1} / ${c2}). Sirf andaza, medical mashwara nahi.`}</p>
      <div className="acts"><button className="btn sm or" onClick={pdf} disabled={busy}><FileDown size={15} /> PDF</button></div>
      <ShareBar data={share} shareLabel={l === "en" ? "Share" : "Share"} saveLabel={l === "en" ? "Image" : "Image"} extra={<><button className="btn sm ghost" onClick={() => { apply(); toast(T.saved[l]); }}><Download size={15} /> {T.apply[l]}</button></>} />
    </div>
  );
}
