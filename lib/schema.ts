import { z } from "zod";

/* ---------- Domain schemas (validated on load from localStorage) ---------- */
export const MacrosSchema = z.object({ kcal: z.number(), carbs: z.number(), protein: z.number(), fat: z.number() });
export type Macros = z.infer<typeof MacrosSchema>;

export const FoodSchema = MacrosSchema.extend({ id: z.string(), name: z.string(), serving: z.string() });
export type Food = z.infer<typeof FoodSchema>;

export const DiaryItemSchema = MacrosSchema.extend({
  id: z.string(), name: z.string(), serving: z.string(), qty: z.number(),
  /** nutrients for one serving, so quantity can be changed later */
  per: MacrosSchema,
});
export type DiaryItem = z.infer<typeof DiaryItemSchema>;

export const MealKeySchema = z.enum(["breakfast", "lunch", "dinner", "snacks"]);
export type MealKey = z.infer<typeof MealKeySchema>;

export const MealSchema = z.object({
  items: z.array(DiaryItemSchema), skipped: z.boolean().optional(),
  where: z.string().optional(), with: z.string().optional(),
});
export type Meal = z.infer<typeof MealSchema>;

export const DaySchema = z.object({
  meals: z.partialRecord(MealKeySchema, MealSchema),
  water: z.number().min(0).max(40),
});
export type Day = z.infer<typeof DaySchema>;

export const ProfileSchema = z.object({
  name: z.string().optional(),
  heightCm: z.number().min(100).max(250),
  weightKg: z.number().min(20).max(300),
  age: z.number().min(5).max(110).optional(),
  sex: z.enum(["m", "f"]),
  activity: z.number(),
  cutoff: z.enum(["asia", "who"]),
  weightUnit: z.enum(["kg", "lb"]),
  heightUnit: z.enum(["cm", "ft"]),
  waistCm: z.number().optional(), neckCm: z.number().optional(), hipCm: z.number().optional(),
  restingHr: z.number().optional(),
  goalKgPerWeek: z.number(), // negative = lose
  activityMinWeek: z.number().optional(), sleepHours: z.number().optional(),
  sugaryDrinksPerDay: z.number().optional(), fruitVegPerDay: z.number().optional(),
});
export type Profile = z.infer<typeof ProfileSchema>;

export const GoalSchema = MacrosSchema.extend({ water: z.number() });
export type Goal = z.infer<typeof GoalSchema>;

export const WeightEntrySchema = z.object({ date: z.string(), weightKg: z.number(), bmi: z.number() });
export type WeightEntry = z.infer<typeof WeightEntrySchema>;

export const StoreSchema = z.object({
  version: z.literal(2),
  profile: ProfileSchema, goal: GoalSchema,
  days: z.record(z.string(), DaySchema),
  weightLog: z.array(WeightEntrySchema),
});
export type StoreData = z.infer<typeof StoreSchema>;

export const DEFAULTS: StoreData = {
  version: 2,
  profile: { age: 20, heightCm: 170, weightKg: 70, sex: "m", activity: 1.375, cutoff: "asia", weightUnit: "kg", heightUnit: "cm", goalKgPerWeek: 0 },
  goal: { kcal: 2000, carbs: 250, protein: 90, fat: 56, water: 8 },
  days: {}, weightLog: [],
};
