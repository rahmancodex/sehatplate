import type { BmiKey, BpKey } from "../lib/calc";

/* ---------- Protein foods ---------- */
export type Diet = "all" | "egg" | "veg";
export interface ProteinFood { id: string; name: string; serving: string; protein: number; kcal: number; diet: "v" | "e" | "m"; emoji: string; group: string }
export const PROTEIN_FOODS: ProteinFood[] = [
  { id: "eggs2", name: "Boiled eggs", serving: "2 eggs", protein: 12.6, kcal: 156, diet: "e", emoji: "🥚", group: "egg" },
  { id: "omelette", name: "Masala omelette", serving: "2-egg omelette", protein: 13, kcal: 220, diet: "e", emoji: "🍳", group: "egg" },
  { id: "chicken-breast", name: "Grilled chicken breast", serving: "100 g", protein: 31, kcal: 165, diet: "m", emoji: "🍗", group: "meat" },
  { id: "tikka", name: "Chicken tikka", serving: "1 leg piece, 150 g", protein: 32, kcal: 260, diet: "m", emoji: "🍢", group: "meat" },
  { id: "seekh", name: "Seekh kebab", serving: "2 pieces, 100 g", protein: 18, kcal: 250, diet: "m", emoji: "🍢", group: "meat" },
  { id: "shami", name: "Shami kebab", serving: "2 pieces, 100 g", protein: 16, kcal: 260, diet: "m", emoji: "🍘", group: "meat" },
  { id: "karahi", name: "Chicken karahi", serving: "small plate, 150 g", protein: 23, kcal: 270, diet: "m", emoji: "🍛", group: "meat" },
  { id: "qeema", name: "Beef qeema", serving: "1 bowl, 200 g", protein: 28, kcal: 380, diet: "m", emoji: "🥘", group: "meat" },
  { id: "fish", name: "Grilled fish", serving: "1 fillet, 150 g", protein: 30, kcal: 200, diet: "m", emoji: "🐟", group: "meat" },
  { id: "tuna", name: "Tuna (tinned)", serving: "small tin, 100 g", protein: 26, kcal: 116, diet: "m", emoji: "🐟", group: "meat" },
  { id: "daal", name: "Masoor or moong daal", serving: "1 bowl, 200 g", protein: 12, kcal: 220, diet: "v", emoji: "🍲", group: "legume" },
  { id: "chana", name: "Chana (cholay)", serving: "1 bowl, 200 g", protein: 12, kcal: 280, diet: "v", emoji: "🫘", group: "legume" },
  { id: "rajma", name: "Rajma", serving: "1 bowl, 200 g", protein: 15, kcal: 260, diet: "v", emoji: "🫘", group: "legume" },
  { id: "lobia", name: "Lobia", serving: "1 bowl, 200 g", protein: 14, kcal: 230, diet: "v", emoji: "🫘", group: "legume" },
  { id: "cheela", name: "Moong daal cheela", serving: "2 pieces", protein: 12, kcal: 250, diet: "v", emoji: "🥞", group: "legume" },
  { id: "soya", name: "Soya chunks", serving: "30 g dry, 1 handful", protein: 15, kcal: 100, diet: "v", emoji: "🌱", group: "legume" },
  { id: "dahi", name: "Plain dahi", serving: "1 cup, 245 g", protein: 8.5, kcal: 150, diet: "v", emoji: "🥣", group: "dairy" },
  { id: "hung-curd", name: "Hung curd (Greek style)", serving: "170 g", protein: 17, kcal: 100, diet: "v", emoji: "🥣", group: "dairy" },
  { id: "milk", name: "Milk", serving: "1 glass, 250 ml", protein: 8, kcal: 160, diet: "v", emoji: "🥛", group: "dairy" },
  { id: "lassi", name: "Namkeen lassi", serving: "1 glass, 300 ml", protein: 8, kcal: 130, diet: "v", emoji: "🥛", group: "dairy" },
  { id: "paneer", name: "Paneer", serving: "100 g", protein: 18, kcal: 265, diet: "v", emoji: "🧀", group: "dairy" },
  { id: "peanuts", name: "Peanuts", serving: "30 g, 1 handful", protein: 7.5, kcal: 170, diet: "v", emoji: "🥜", group: "nuts" },
  { id: "almonds", name: "Almonds", serving: "30 g, about 23", protein: 6, kcal: 170, diet: "v", emoji: "🌰", group: "nuts" },
  { id: "pb", name: "Peanut butter", serving: "2 tbsp", protein: 8, kcal: 190, diet: "v", emoji: "🥜", group: "nuts" },
  { id: "whey", name: "Whey protein", serving: "1 scoop, 30 g", protein: 24, kcal: 120, diet: "v", emoji: "💪", group: "supp" },
  { id: "roti", name: "Roti (whole wheat)", serving: "2 rotis", protein: 8, kcal: 240, diet: "v", emoji: "🫓", group: "grain" },
];
export const GROUP_COLOR: Record<string, string> = { egg: "#FFE08A", meat: "#FFB4A0", legume: "#C8F169", dairy: "#BDEBF2", nuts: "#F8C9A0", supp: "#D9CCFB", grain: "#FFF1B8" };

/* ---------- Drinks (sugar) ---------- */
export const DRINKS = [
  { name: "Cola can", serving: "345 ml", sugarG: 41, emoji: "🥤" }, { name: "Sting", serving: "250 ml", sugarG: 28, emoji: "⚡" },
  { name: "Rooh Afza", serving: "1 glass", sugarG: 30, emoji: "🌹" }, { name: "Mango juice pack", serving: "200 ml", sugarG: 24, emoji: "🥭" },
  { name: "Sugarcane juice", serving: "300 ml", sugarG: 42, emoji: "🎋" }, { name: "Sweet lassi", serving: "300 ml", sugarG: 30, emoji: "🥛" },
  { name: "Chai, 2 sugars", serving: "1 cup", sugarG: 8, emoji: "☕" }, { name: "Iced tea", serving: "400 ml", sugarG: 35, emoji: "🧊" },
] as const;

/* ---------- Plate ---------- */
export const PLATE = [
  { key: "veg", from: 90, to: 270, color: "#7BE495", emoji: "🥗", title: "Vegetables & fruit", share: "Half the plate", text: "Bhindi, palak, tori, karela, gobi, salad, carrot, cucumber, plus a fruit like apple or orange. Colour = nutrients." },
  { key: "pro", from: 270, to: 360, color: "#FFB4A0", emoji: "🍗", title: "Protein", share: "A quarter", text: "Chicken, fish, eggs, daal, chana, rajma, dahi, paneer. A palm-sized portion of meat." },
  { key: "carb", from: 0, to: 90, color: "#FFE08A", emoji: "🫓", title: "Roti, rice or aloo", share: "A quarter", text: "One whole-wheat roti or a small cup of rice. Skip the extra naan with biryani." },
] as const;

/* ---------- Myths ---------- */
export const MYTHS: { q: string; fact: boolean; why: string }[] = [
  { q: "Skipping breakfast ruins your metabolism.", fact: false, why: "Mostly a myth. What matters is your total eating across the day. But if skipping makes you overeat late at night, a quick protein breakfast like 2 boiled eggs can help." },
  { q: "Eating late at night makes you gain weight by itself.", fact: false, why: "Total calories matter most, not the clock. Late meals tend to be bigger and fattier, and they can hurt sleep, so that's where the trouble comes from." },
  { q: "Roti and rice are bad for you.", fact: false, why: "Carbs are fine in the right amount. One or two whole-wheat rotis or a small cup of rice, with plenty of sabzi and protein, fits a healthy diet." },
  { q: "Crunches burn belly fat.", fact: false, why: "You can't pick where fat comes from. Fat loss happens across the whole body when you eat a bit less and move more." },
  { q: "Everyone must drink exactly 8 glasses of water.", fact: false, why: "8 glasses is a handy guide, not a rule. Needs change with weight, heat and exercise, and food and tea add to your total." },
  { q: "Cold drinks count the same as water.", fact: false, why: "They hydrate you, but a can of cola carries around 10 teaspoons of sugar. Water is the best everyday choice." },
  { q: "A BMI of 24 means the same risk for everyone.", fact: false, why: "South Asians tend to carry more body fat at the same BMI, so WHO experts suggest acting from a BMI of 23." },
  { q: "Only gym-goers need to think about protein.", fact: false, why: "Everyone needs protein for muscles, skin and immunity. The minimum is about 0.8 g per kg of body weight." },
  { q: "Fruit sugar is as bad as the sugar in soft drinks.", fact: false, why: "Whole fruit comes with fibre, water and nutrients that slow sugar absorption. Fruit juice is closer to a soft drink, so eat the fruit instead." },
  { q: "Short sleep can make you hungrier.", fact: true, why: "Fact. People who sleep too little tend to feel hungrier and crave sugary, fatty food. Aim for 7 to 8 hours." },
  { q: "A 30-minute brisk walk most days really helps.", fact: true, why: "Fact. WHO recommends at least 150 minutes of moderate activity a week, and a brisk walk counts." },
  { q: "Waist size can show health risk that BMI misses.", fact: true, why: "Fact. Fat around the middle is linked to diabetes and heart disease, so keeping your waist under half your height is a useful second check." },
];

/* ---------- BMI copy ---------- */
export const BMI_META: Record<BmiKey, { name: string; color: string; mood: "care" | "cheer" | "meh"; msg: string; tips: [string, string][] }> = {
  under: { name: "Underweight", color: "#4C9BE8", mood: "care", msg: "A little under the healthy range. Let's build up with good food, you've got this.",
    tips: [["🥛", "Add energy-dense desi foods: full-cream milk, banana-date shake, peanuts, ghee on roti."], ["🍳", "Eat protein at every meal: eggs, daal, chicken, dahi."], ["🏋️", "Light strength training helps new weight go on as muscle, not just fat."], ["🩺", "If you're losing weight without trying, see a doctor."]] },
  ok: { name: "Healthy", color: "#7BE495", mood: "cheer", msg: "Great job! You're in the healthy range. Keep it going.",
    tips: [["🚶", "Aim for 150 minutes of brisk activity a week (WHO guideline)."], ["🥗", "Fill half your plate with sabzi or salad, a quarter protein, a quarter roti or rice."], ["💧", "Sip water through the day. Cold drinks and chai don't count the same."], ["😴", "Sleep 7 to 8 hours. Short sleep is linked to weight gain."]] },
  over: { name: "Overweight", color: "#FFC83D", mood: "meh", msg: "A bit above the healthy range. Small daily changes make a big difference.",
    tips: [["🥤", "Swap one sugary drink a day for water or plain lassi. It's the easiest big win."], ["🍳", "Start the day with protein, like 2 boiled eggs. You stay full for longer."], ["🚶", "Walk 20 to 30 minutes after dinner. Small steps add up."], ["📓", "Log meals in the Diary for a week. Most people eat more than they think."]] },
  obese: { name: "Obese", color: "#FF7A7A", mood: "care", msg: "Higher health risk here, but you can change it. Start small and be consistent.",
    tips: [["🩺", "Check in with a doctor or dietitian, and get blood sugar and blood pressure checked."], ["🍟", "Cut fried food and sugary drinks first. They hold the most hidden calories."], ["🚶", "Start with daily walks and build up slowly. Consistency beats intensity."], ["📓", "Track your meals in the Diary so you can see where the calories come from."]] },
};

/* ---------- Activities (MET values from the Compendium of Physical Activities, rounded) ---------- */
export const ACTIVITIES = [
  { id: "walk", name: "Walking (brisk)", met: 4.3, emoji: "🚶" }, { id: "jog", name: "Jogging", met: 7, emoji: "🏃" },
  { id: "cricket", name: "Cricket", met: 5, emoji: "🏏" }, { id: "football", name: "Football", met: 7, emoji: "⚽" },
  { id: "badminton", name: "Badminton", met: 5.5, emoji: "🏸" }, { id: "cycle", name: "Cycling", met: 8, emoji: "🚴" },
  { id: "swim", name: "Swimming", met: 6, emoji: "🏊" }, { id: "gym", name: "Gym weights", met: 4.5, emoji: "🏋️" },
  { id: "skip", name: "Skipping rope", met: 11, emoji: "🪢" }, { id: "yoga", name: "Yoga", met: 2.5, emoji: "🧘" },
  { id: "stairs", name: "Climbing stairs", met: 8.8, emoji: "🪜" }, { id: "clean", name: "House cleaning", met: 3.3, emoji: "🧹" },
] as const;

export const BP_META: Record<BpKey, { name: string; color: string; text: string }> = {
  normal: { name: "Normal", color: "#7BE495", text: "A healthy reading. Keep up regular activity, less salt and enough sleep." },
  elevated: { name: "Elevated", color: "#B8F08A", text: "Slightly high. Cut salt and pickles, walk daily and re-check in a few weeks." },
  stage1: { name: "High (stage 1)", color: "#FFC83D", text: "Repeated readings like this need a doctor's advice. Lifestyle changes help a lot." },
  stage2: { name: "High (stage 2)", color: "#FF9F6B", text: "Please see a doctor soon for a proper check and treatment plan." },
  crisis: { name: "Very high", color: "#FF7A7A", text: "If you also have chest pain, headache, weakness or trouble breathing, seek emergency care now. Otherwise re-check after resting 5 minutes and call a doctor." },
};

export const REFERENCES = [
  { label: "WHO expert consultation on Asian BMI cut-offs (Lancet, 2004)", href: "https://pubmed.ncbi.nlm.nih.gov/14726171/" },
  { label: "ISSN position stand: protein and exercise (2017)", href: "https://pubmed.ncbi.nlm.nih.gov/28642676/" },
  { label: "Schoenfeld & Aragon, protein per meal (2018)", href: "https://pubmed.ncbi.nlm.nih.gov/29497353/" },
] as const;
