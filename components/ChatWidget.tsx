"use client";
import { useEffect, useRef, useState, type ReactNode } from "react";
import { AnimatePresence, motion } from "framer-motion";
import Link from "next/link";
import { Bot, FileDown, RotateCcw, Send, X } from "lucide-react";
import { ShareBar, type ShareData } from "./share";
import { toast, party } from "./ui";
import { bmi as calcBmi, bmiCategory, calorieTarget, healthyRange, waterLitres, glassesFor, CUTOFFS, weightDelta, proteinCombos, proteinPerDay, bedtimes, fmtClock, type ProteinLevel } from "../lib/calc";
import { BMI_META, PROTEIN_FOODS } from "../data/content";
import { FOODS } from "../data/foods";
import { buildReport } from "../lib/report";
import { useStore } from "../store/useStore";

type Lang = "en" | "ur";
type A = { name?: string; age?: number; sex?: "m" | "f"; heightCm?: number; weightKg?: number; activity?: number; goal?: number; waist?: number | null; sleep?: number | null; level?: number; hot?: number; wake?: number; meal?: string };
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
const parseWake = (s: string) => { const m = s.toLowerCase().match(/(\d{1,2})(?::(\d{2}))?\s*(am|pm)?/); if (!m) return null; let h = +m[1]; const mi = +(m[2] || 0); if (m[3] === "pm" && h < 12) h += 12; if (m[3] === "am" && h === 12) h = 0; return h < 24 && mi < 60 ? h * 60 + mi : null; };
const EXTRA: Step[] = [
  { key: "level", kind: "choice", q: { en: "How much protein do you need?", ur: "Aap ko kitni protein chahiye?" }, choices: [{ label: { en: "Normal (0.8 g/kg)", ur: "Aam (0.8 g/kg)" }, value: 0.8 }, { label: { en: "Active (1.2)", ur: "Active (1.2)" }, value: 1.2 }, { label: { en: "Gym / muscle (1.6)", ur: "Gym / muscle (1.6)" }, value: 1.6 }] },
  { key: "hot", kind: "choice", q: { en: "How is the weather and your day?", ur: "Mausam aur aap ka din kaisa hai?" }, choices: [{ label: { en: "Normal day", ur: "Aam din" }, value: 0 }, { label: { en: "Hot or sweaty", ur: "Garmi / paseena" }, value: 1 }] },
  { key: "wake", kind: "text", q: { en: "What time do you need to wake up? Like 6:30 am", ur: "Kis waqt uthna hai? Jaise 6:30 am" }, parse: parseWake, err: { en: "Try a time like 6:30 am or 7.", ur: "6:30 am ya 7 jaisa waqt likhein." } },
  { key: "meal", kind: "choice", q: { en: "Which meal do you want an idea for?", ur: "Kis meal ka idea chahiye?" }, choices: [{ label: { en: "Breakfast", ur: "Nashta" }, value: "breakfast" }, { label: { en: "Lunch", ur: "Lunch" }, value: "lunch" }, { label: { en: "Dinner", ur: "Raat ka khana" }, value: "dinner" }, { label: { en: "Snack", ur: "Snack" }, value: "snack" }] },
];
const S = (k: keyof A) => [...STEPS, ...EXTRA].find((s) => s.key === k)!;
type FlowId = "report" | "bmi" | "protein" | "water" | "sleep" | "meal";
const FLOW_KEYS: Record<FlowId, (keyof A)[]> = {
  report: ["name", "age", "sex", "heightCm", "weightKg", "activity", "goal", "waist", "sleep"],
  bmi: ["heightCm", "weightKg"], protein: ["weightKg", "level"], water: ["weightKg", "hot"], sleep: ["wake"], meal: ["meal", "sex", "age", "heightCm", "weightKg", "activity", "goal"],
};
const MENU: { id: FlowId | "consult" | "tips" | "update"; icon: string; en: string; ur: string }[] = [
  { id: "report", icon: "📋", en: "My report", ur: "Meri report" }, { id: "bmi", icon: "⚖️", en: "BMI", ur: "BMI" }, { id: "protein", icon: "💪", en: "Protein plan", ur: "Protein plan" },
  { id: "water", icon: "💧", en: "Water", ur: "Paani" }, { id: "sleep", icon: "😴", en: "Sleep time", ur: "Neend ka waqt" }, { id: "meal", icon: "🍽️", en: "Meal idea", ur: "Khane ka idea" },
  { id: "consult", icon: "🩺", en: "Consultation", ur: "Consultation" }, { id: "tips", icon: "💡", en: "Health tips", ur: "Health tips" },
];
const TIPS: { en: string; ur: string; q: string }[] = [
  { en: "Lose weight", ur: "Wazan kam", q: "weight loss" }, { en: "Gain muscle", ur: "Wazan barhana", q: "gain muscle" }, { en: "Less sugar", ur: "Kam cheeni", q: "sugar" }, { en: "Better sleep", ur: "Behtar neend", q: "sleep" },
  { en: "Stress", ur: "Tension", q: "stress" }, { en: "Belly fat", ur: "Pait ki charbi", q: "belly fat" }, { en: "Blood pressure", ur: "Blood pressure", q: "blood pressure" }, { en: "Vitamin D", ur: "Vitamin D", q: "vitamin d" },
  { en: "Fasting", ur: "Roza", q: "fasting" }, { en: "Gym food", ur: "Gym khana", q: "gym" }, { en: "Acidity", ur: "Acidity", q: "acidity" }, { en: "Iron", ur: "Khoon ki kami", q: "iron" },
];


const T = {
  hi: { en: "Hi! I'm Sehat Buddy 👋 I'll ask a few quick questions and make your health report. You can download it as a PDF or picture.", ur: "Assalam o Alaikum! Main Sehat Buddy hoon 👋 Chand sawal poochhunga aur aap ki health report banaunga. PDF ya picture mein download kar sakte hain." },
  skip: { en: "Skip", ur: "Skip" }, ph: { en: "Ask any health question…", ur: "Sehat ka koi bhi sawal…" }, send: { en: "Send", ur: "Bhejein" },
  done: { en: "All done! Here is your report 👇", ur: "Ho gaya! Ye hai aap ki report 👇" },
  ask: { en: "You can now ask me things like “how much protein?”, “weight loss tips” or “how much water?”", ur: "Ab aap pooch sakte hain jaise “protein kitna?”, “wazan kam kaise?” ya “paani kitna?”" },
  title: { en: "Sehat Buddy", ur: "Sehat Buddy" }, restart: { en: "Start again", ur: "Dobara shuru" },
  unknown: { en: "I'm not sure about that one. Try the Protein, Calories or Water tools, or ask a doctor or dietitian.", ur: "Is ka mujhe pakka nahi pata. Protein, Calories ya Water tools dekhein, ya doctor/dietitian se poochein." },
  danger: { en: "I'm sorry you're going through this. Please talk to a doctor or someone you trust right now, and if you are in danger, go to the nearest emergency room.", ur: "Mujhe afsos hai. Foran kisi doctor ya apne bharose ke insaan se baat karein, aur khatra ho to qareebi emergency jayein." },
  tools: { en: "Open full tools", ur: "Saare tools dekhein" }, apply: { en: "Save to my profile", ur: "Profile mein save karein" }, saved: { en: "Saved. All tools now use your numbers.", ur: "Save ho gaya. Ab saare tools aap ke numbers use karenge." },
};

const T2 = {
  menu: { en: "What would you like to do?", ur: "Aap kya karna chahte hain?" }, back: { en: "Welcome back", ur: "Wapis khush aamdeed" }, cancel: { en: "Cancel", ur: "Cancel" }, menuBtn: { en: "Menu", ur: "Menu" },
  saved2: { en: "Saved on this device, so I'll remember you next time.", ur: "Is device par save ho gaya, agli dafa yaad rahega." },
  more: { en: "Anything else?", ur: "Aur kuch?" }, tipsQ: { en: "Pick a topic or type your own question:", ur: "Topic chunein ya apna sawal likhein:" },
  consult: { en: "I can't give medical advice, but you can send Izma Zahir a consultation request with your results. It opens a ready message you can send.", ur: "Main medical mashwara nahi de sakta, lekin aap apni results ke saath Izma Zahir ko consultation request bhej sakte hain. Tayyar message khul jata hai." },
  openC: { en: "Request a consultation", ur: "Consultation request" }, meal: { en: "Here are a few ideas near", ur: "Ye kuch idea hain taqreeban" },
  thanks: { en: "Anytime! Stay healthy 💚", ur: "Koi baat nahi! Sehatmand rahein 💚" }, noMed: { en: "General guidance only, not medical advice.", ur: "Sirf aam rehnumai, medical mashwara nahi." },
};

const QA: { k: RegExp; en: string; ur: string }[] = [
  { k: /^\s*(hi|hello|hey|salam|assalam|aoa)\b/i, en: "Hello! 👋 Tap a button below or ask me anything about food, weight, sleep or fitness.", ur: "Assalam o Alaikum! 👋 Neeche button dabayein ya khane, wazan, neend ya fitness ke baare mein poochein." },
  { k: /(thank|shukr|thanks)/i, en: "Anytime! Stay healthy 💚", ur: "Koi baat nahi! Sehatmand rahein 💚" },
  { k: /(belly|pait|tummy|waist|kamar)/i, en: "You can't spot-reduce fat, but waist shrinks with a small calorie deficit, daily 30 minute walks, more protein and fibre, and less sugar. Keep waist under half your height.", ur: "Sirf pait ki charbi kam nahi hoti, lekin thori calorie deficit, roz 30 minute walk, zyada protein/fibre aur kam cheeni se kamar kam hoti hai. Kamar qad ke aadhe se kam rakhein." },
  { k: /(blood pressure|bp|hypertension|salt|namak)/i, en: "Keep salt under 5 g a day, eat fruit and veg, walk, and keep weight healthy. Normal is below 120/80. Check the BP tool, and see a doctor if it stays 140/90 or more.", ur: "Namak roz 5 g se kam, phal sabziyan, walk aur sehatmand wazan. Normal 120/80 se neeche. BP tool dekhein, 140/90 se upar rahe to doctor se milein." },
  { k: /(vitamin ?d|dhoop|sunlight)/i, en: "Many people in Pakistan are low in vitamin D. 15 to 20 minutes of midday sun on arms and legs a few times a week helps. Ask a doctor about a test before taking supplements.", ur: "Pakistan mein bohat logon mein vitamin D kam hota hai. Hafte mein kai dafa dopahar ki dhoop 15-20 minute lein. Supplement se pehle test karwayein." },
  { k: /(roza|fast|ramad|ramzan|iftar|sehri)/i, en: "For Ramadan: have dates and water at iftar, then a normal meal, not a feast. At sehri eat protein and slow carbs like eggs, daal, oats and dahi, and drink plenty of water between iftar and sehri.", ur: "Ramzan mein iftar par khajoor aur paani, phir normal khana. Sehri mein anday, daal, oats, dahi aur khoob paani. Tali cheezein kam rakhein." },
  { k: /(gym|supplement|whey|creatine|pre.?workout)/i, en: "Food first: eggs, chicken, daal, milk and dahi cover most needs. Whey is just convenient protein, and creatine is well studied, but check with a doctor if you have kidney problems.", ur: "Pehle khana: anday, chicken, daal, doodh, dahi. Whey sirf asaan protein hai, creatine par tehqeeq hai, lekin gurday ka masla ho to doctor se poochein." },
  { k: /(acid|gas|heartburn|seene mein jalan|hazma|digest|qabz|constipation)/i, en: "Eat smaller meals, avoid lying down for 2 hours after eating, cut very spicy and fried food, add fibre and water. If it happens often or with pain or weight loss, see a doctor.", ur: "Chhote meals lein, khane ke 2 ghante tak na letein, tikha aur tala kam karein, fibre aur paani barhayein. Bar bar ho ya dard/wazan kam ho to doctor se milein." },
  { k: /(iron|anemi|anaemi|khoon ki kami|hemoglobin|weak|kamzori)/i, en: "Iron comes from red meat, liver, daal, chana, spinach and dates. Add lemon or orange for absorption and keep chai away from meals. Get a blood test before taking iron tablets.", ur: "Iron gosht, kaleji, daal, chana, palak aur khajoor mein hota hai. Lemon ke saath lein aur khane ke saath chai na pien. Goliyan lene se pehle blood test karwayein." },
  { k: /(cholesterol|heart|dil|ghee|oil|tel)/i, en: "Use less ghee and oil, swap fried snacks for nuts, eat daal, oats and fish, and walk daily. Check cholesterol with a blood test, especially if family members have heart disease.", ur: "Ghee aur tel kam, tale hue snacks ki jagah nuts, daal, oats aur machli, aur roz walk. Khaas kar khandan mein dil ka masla ho to cholesterol test karwayein." },
  { k: /(skin|hair|baal|jild)/i, en: "Skin and hair like protein, water, sleep and a varied diet with fruit and veg. Sudden hair loss or skin changes are worth a doctor visit.", ur: "Jild aur baalon ko protein, paani, neend aur phal sabziyan chahiye. Achanak baal girna ya jild ki tabdili ho to doctor se milein." },
  { k: /(snack|bhook|hunger|craving)/i, en: "Try roasted chana, a banana, dahi, a handful of nuts or fruit chaat. Drink water first, since thirst can feel like hunger.", ur: "Bhuna chana, kela, dahi, mutthi bhar nuts ya fruit chaat try karein. Pehle paani pien, pyaas kabhi bhook lagti hai." },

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
  const { profile, setProfile } = useStore();
  const [open, setOpen] = useState(false);
  const [lang, setLang] = useState<Lang>("en");
  const [msgs, setMsgs] = useState<Msg[]>([]);
  const [flow, setFlow] = useState<{ id: FlowId; keys: (keyof A)[]; idx: number } | null>(null);
  const [ans, setAns] = useState<A>({});
  const [tips, setTips] = useState(false);
  const [txt, setTxt] = useState("");
  const [typing, setTyping] = useState(false);
  const end = useRef<HTMLDivElement>(null);
  const started = useRef(false);
  const l = lang;
  const known = !!profile.name;

  const botSay = (m: Msg, delay = 450) => { setTyping(true); return new Promise<void>((res) => setTimeout(() => { setMsgs((x) => [...x, m]); setTyping(false); res(); }, delay)); };
  const me = (text: string) => setMsgs((x) => [...x, { from: "me", text }]);
  useEffect(() => { end.current?.scrollIntoView({ behavior: "smooth", block: "end" }); }, [msgs, typing, open]);
  const greet = () => botSay({ from: "bot", text: known ? `${T2.back[l]}, ${profile.name}! 👋 ${T2.menu[l]}` : `${T.hi[l]} ${T2.menu[l]}` }, 250);
  useEffect(() => { if (open && !started.current) { started.current = true; greet(); } }); // eslint-disable-line react-hooks/exhaustive-deps
  const restart = () => { started.current = true; setMsgs([]); setFlow(null); setAns({}); setTxt(""); setTips(false); setTimeout(() => greet(), 50); };

  const saved = (): A => ({ name: profile.name, age: profile.age, sex: profile.sex, heightCm: profile.heightCm, weightKg: profile.weightKg, activity: profile.activity, goal: profile.goalKgPerWeek, waist: profile.waistCm ?? null, sleep: profile.sleepHours ?? null });

  const report = async (a: A) => {
    const b = calcBmi(a.weightKg!, a.heightCm!), cat = bmiCategory(b, "asia"), meta = BMI_META[cat], hr = healthyRange(a.heightCm!, "asia");
    const c = calorieTarget(a.sex!, a.weightKg!, a.heightCm!, a.age!, a.activity!, a.goal!), wl = waterLitres(a.weightKg!, 0.2, false);
    setProfile({ name: a.name, age: a.age, sex: a.sex, heightCm: a.heightCm, weightKg: a.weightKg, activity: a.activity, goalKgPerWeek: a.goal, cutoff: "asia", ...(a.waist ? { waistCm: a.waist } : {}), ...(a.sleep ? { sleepHours: a.sleep } : {}) });
    await botSay({ from: "bot", text: T.done[l] }, 700);
    await botSay({ from: "bot", node: <ReportCard a={a} b={b} meta={meta} hr={hr} c={c} wl={wl} lang={l} /> }, 400);
    party(60); await botSay({ from: "bot", text: T2.saved2[l] }, 500);
  };

  const run = async (id: FlowId, a: A) => {
    const say = (text: string, d = 600) => botSay({ from: "bot", text }, d);
    if (id === "report") await report(a);
    else if (id === "bmi") {
      const b = calcBmi(a.weightKg!, a.heightCm!), cat = bmiCategory(b, "asia"), hr = healthyRange(a.heightCm!, "asia"), d = weightDelta(a.weightKg!, a.heightCm!, "asia");
      await say(`BMI ${b.toFixed(1)} · ${BMI_META[cat].name}. ${l === "en" ? "Healthy weight for your height" : "Aap ke qad ka sehatmand wazan"}: ${hr.lo}-${hr.hi} kg. ${d.dir === "ok" ? (l === "en" ? "You are in range 🎉" : "Aap range mein hain 🎉") : d.dir === "lose" ? (l === "en" ? `About ${d.kg} kg to lose, slowly.` : `Taqreeban ${d.kg} kg aahista kam karein.`) : (l === "en" ? `About ${d.kg} kg to gain.` : `Taqreeban ${d.kg} kg barhayein.`)} ${l === "en" ? "(South Asian cut-offs)" : "(South Asian cut-offs)"}`);
    } else if (id === "protein") {
      const t = proteinPerDay(a.weightKg!, a.level as ProteinLevel), per = Math.round(t / 4), cs = proteinCombos(PROTEIN_FOODS, per, Math.random, 2);
      await say(l === "en" ? `You need about ${t} g of protein a day. That is roughly ${per} g per meal over 4 meals.` : `Aap ko roz taqreeban ${t} g protein chahiye. Yani 4 meals mein taqreeban ${per} g har meal.`);
      if (cs.length) await botSay({ from: "bot", node: <div>{cs.map((c, k) => <div key={k} style={{ marginTop: k ? 8 : 0 }}><b>{l === "en" ? "Idea" : "Idea"} {k + 1} · {Math.round(c.protein)} g · {Math.round(c.kcal)} kcal</b><br />{c.picks.map((p) => `${p.food.emoji} ${p.mult === 1 ? "" : p.mult + "× "}${p.food.name}`).join(" + ")}</div>)}</div> }, 400);
    } else if (id === "water") {
      const w = waterLitres(a.weightKg!, 0.2, a.hot === 1);
      await say(l === "en" ? `About ${w.toFixed(1)} litres a day, which is ${glassesFor(w)} glasses. Sip through the day, and drink more if your urine is dark.` : `Roz taqreeban ${w.toFixed(1)} litre, yani ${glassesFor(w)} glass. Din bhar thora thora pien, peshab gehra ho to zyada.`);
    } else if (id === "sleep") {
      const bt = bedtimes(a.wake!);
      await botSay({ from: "bot", node: <div><b>{l === "en" ? `To wake at ${fmtClock(a.wake!)}, go to bed at:` : `${fmtClock(a.wake!)} par uthne ke liye soyein:`}</b>{bt.map((b) => <div key={b.cycles}>{fmtClock(b.at)} · {b.hours} {l === "en" ? "hours" : "ghante"} ({b.cycles} {l === "en" ? "cycles" : "cycles"})</div>)}<div className="xs muted" style={{ marginTop: 4 }}>{l === "en" ? "Includes about 15 minutes to fall asleep." : "Neend aane ke 15 minute shamil hain."}</div></div> }, 500);
    } else if (id === "meal") {
      const c = calorieTarget(a.sex!, a.weightKg!, a.heightCm!, a.age!, a.activity!, a.goal!), share = { breakfast: 0.25, lunch: 0.35, dinner: 0.3, snack: 0.1 }[a.meal as string] ?? 0.3, t = Math.round(c.target * share);
      const pool = FOODS.filter((f) => f.kcal >= t * 0.75 && f.kcal <= t * 1.25 && f.protein >= 3).sort(() => Math.random() - 0.5).slice(0, 3);
      await say(`${T2.meal[l]} ${t} kcal:`);
      await botSay({ from: "bot", node: <div>{pool.length ? pool.map((f) => <div key={f.id} style={{ marginTop: 4 }}><b>{f.name}</b> · {f.serving}<br /><span className="xs muted">{f.kcal} kcal · {f.protein} g protein</span></div>) : (l === "en" ? "No match, try the Diary tool." : "Koi match nahi, Diary tool try karein.")}</div> }, 400);
    }
    await botSay({ from: "bot", text: T2.more[l] }, 500);
  };

  const ask = async (t: string, rulesFirst = false) => {
    me(t); const hit = QA.find((q) => q.k.test(t));
    const rule = hit ? (hit.en === "DANGER" ? T.danger[l] : hit[l]) : null;
    if (hit?.en === "DANGER" || (rulesFirst && rule)) { await botSay({ from: "bot", text: rule! }, 600); return; }
    setTyping(true);
    try {
      const hist = [...msgs.filter((m) => m.text).slice(-6).map((m) => ({ role: m.from === "me" ? "user" : "assistant", content: m.text! })), { role: "user", content: t }];
      const ctx = known ? `${profile.sex === "m" ? "male" : "female"}, age ${profile.age ?? "?"}, ${profile.heightCm} cm, ${profile.weightKg} kg` : "";
      const r = await fetch("/api/chat/", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ messages: hist, context: ctx }) });
      if (r.ok) { const j = await r.json(); if (j.reply) { setTyping(false); await botSay({ from: "bot", text: j.reply }, 50); return; } }
    } catch { /* fall back to built-in answers */ }
    setTyping(false);
    await botSay({ from: "bot", text: rule ?? T.unknown[l] }, 300);
  };

  const begin = async (id: FlowId, label: string) => {
    if (typing) return; setTips(false); me(label);
    const base: A = id === "report" || !known ? {} : saved();
    const keys = FLOW_KEYS[id].filter((k) => base[k] == null);
    setAns(base);
    if (!keys.length) { await run(id, base); return; }
    setFlow({ id, keys, idx: 0 }); await botSay({ from: "bot", text: S(keys[0]).q[l] });
  };
  const advance = async (value: unknown, shown: string) => {
    if (!flow) return; const key = flow.keys[flow.idx], next = { ...ans, [key]: value } as A;
    setAns(next); me(shown); setTxt("");
    if (flow.idx + 1 < flow.keys.length) { setFlow({ ...flow, idx: flow.idx + 1 }); await botSay({ from: "bot", text: S(flow.keys[flow.idx + 1]).q[l] }); }
    else { const id = flow.id; setFlow(null); await run(id, next); }
  };
  const menuPick = async (id: (typeof MENU)[number]["id"], label: string) => {
    if (id === "tips") { setTips(true); me(label); await botSay({ from: "bot", text: T2.tipsQ[l] }, 350); return; }
    if (id === "consult") { if (typing) return; me(label); await botSay({ from: "bot", node: <div>{T2.consult[l]}<div style={{ marginTop: 8 }}><Link href="/consult/" className="btn sm or">{T2.openC[l]}</Link></div><div className="xs muted" style={{ marginTop: 6 }}>{T2.noMed[l]}</div></div> }, 500); return; }
    if (id === "update" ) return;
    await begin(id, label);
  };
  const submit = async () => {
    const t = txt.trim(); if (!t || typing) return;
    if (!flow) { setTxt(""); setTips(false); await ask(t); return; }
    const s = S(flow.keys[flow.idx]), v = s.parse ? s.parse(t) : t;
    if (v == null) { me(t); setTxt(""); await botSay({ from: "bot", text: s.err?.[l] ?? "?" }, 350); return; }
    await advance(v, t);
  };
  const step = flow ? S(flow.keys[flow.idx]) : null;
  const cancel = () => { setFlow(null); setTxt(""); me(T2.cancel[l]); botSay({ from: "bot", text: T2.menu[l] }, 250); };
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
              <div style={{ flex: 1, minWidth: 0, lineHeight: 1.1 }}><b>{T.title[l]}</b><div className="xs" style={{ opacity: 0.75, whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>{known ? profile.name : "Health helper · AI"}</div></div>
              <button className="chatlang" onClick={() => setLang(l === "en" ? "ur" : "en")} aria-label="Change language">{l === "en" ? "Roman Urdu" : "English"}</button>
              <button className="chatx" onClick={restart} aria-label={T.restart[l]} title={T.restart[l]}><RotateCcw size={16} /></button>
              <button className="chatx" onClick={() => setOpen(false)} aria-label="Close chat"><X size={18} /></button>
            </div>
            <div className="chatbody">
              {msgs.map((m, k) => <motion.div key={k} className={"msg " + m.from} initial={{ opacity: 0, y: 10, scale: 0.97 }} animate={{ opacity: 1, y: 0, scale: 1 }}>{m.node ?? m.text}</motion.div>)}
              {typing && <div className="msg bot typing"><i /><i /><i /></div>}
              <div ref={end} />
            </div>
            {!typing && (flow ? (
              <div className="chatq">
                {step?.kind === "choice" && step.choices!.map((c) => <button key={String(c.value)} className="chip" onClick={() => advance(c.value, c.label[l])}>{c.label[l]}</button>)}
                {step?.kind === "optnum" && <button className="chip" onClick={() => advance(null, T.skip[l])}>{T.skip[l]}</button>}
                <button className="chip ghost" onClick={cancel}>✕ {T2.cancel[l]}</button>
              </div>
            ) : tips ? (
              <div className="chatq scroll">
                <button className="chip on" onClick={() => setTips(false)}>← {T2.menuBtn[l]}</button>
                {TIPS.map((x) => <button key={x.q} className="chip" onClick={() => ask(x[l], true)}>{x[l]}</button>)}
              </div>
            ) : (
              <div className="chatq scroll">
                {MENU.map((m) => <button key={m.id} className="chip" onClick={() => menuPick(m.id, m[l])}>{m.icon} {m[l]}</button>)}
              </div>
            ))}
            <form className="chatin" onSubmit={(e) => { e.preventDefault(); submit(); }}>
              <input value={txt} onChange={(e) => setTxt(e.target.value)} placeholder={T.ph[l]} aria-label="Message" disabled={step?.kind === "choice"} />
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
      <ShareBar data={share} shareLabel={l === "en" ? "Share" : "Share"} saveLabel={l === "en" ? "Image" : "Image"} />
    </div>
  );
}
