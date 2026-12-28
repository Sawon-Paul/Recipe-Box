// Plain functions with no database or React, so they are easy to test.
export interface Ingredient { id: string; qty: string; unit: string; name: string }
export interface Recipe {
  id: string; title: string; cooking_time: string; servings: string; category: string;
  ingredients: Ingredient[]; instructions: string; image_url?: string | null;
  user_id?: string; created_at?: string; is_favorite?: boolean;
}
export type RecipeDraft = Pick<Recipe, "title" | "cooking_time" | "servings" | "category" | "ingredients" | "instructions">;

export const CATEGORIES = ["Breakfast", "Lunch", "Dinner", "Dessert"];
export const AISLES = ["Produce", "Dairy & Eggs", "Meat & Fish", "Pantry Staples", "Other"];

export function minutesFrom(text: string | null | undefined): number {
  const t = String(text ?? "").toLowerCase();
  const h = t.match(/(\d+(?:\.\d+)?)\s*h/), m = t.match(/(\d+)\s*m/);
  if (h || m) return Math.round((h ? parseFloat(h[1]) * 60 : 0) + (m ? parseInt(m[1]) : 0));
  return parseInt(t.match(/\d+/)?.[0] ?? "0");
}
export const servingsFrom = (text: string | number | null | undefined) => parseInt(String(text ?? "").match(/\d+/)?.[0] ?? "0");
export const timeLabel = (text: string) => (/^\d+$/.test((text ?? "").trim()) ? `${text.trim()} min` : text);
export const servingsLabel = (text: string) => (/^\d+$/.test((text ?? "").trim()) ? `Serves ${text.trim()}` : text);

const GLYPHS: Record<string, number> = { "½": 0.5, "⅓": 1 / 3, "⅔": 2 / 3, "¼": 0.25, "¾": 0.75, "⅛": 0.125 };
/** Reads "2", "1.5", "1/2", "1 1/2" and "1½". Returns null for anything else, such as "a pinch". */
export function parseQty(text: string): number | null {
  const t = String(text ?? "").trim();
  if (!t) return null;
  const glyph = t.match(/^(\d*)\s*([½⅓⅔¼¾⅛])$/);
  if (glyph) return Number(glyph[1] || 0) + GLYPHS[glyph[2]];
  const frac = t.match(/^(?:(\d+)\s+)?(\d+)\/(\d+)$/);
  if (frac && Number(frac[3])) return Number(frac[1] ?? 0) + Number(frac[2]) / Number(frac[3]);
  return /^\d+(\.\d+)?$/.test(t) ? Number(t) : null;
}
export function formatQty(n: number): string {
  const whole = Math.floor(n + 0.02), rest = n - whole;
  const glyph = Object.entries(GLYPHS).find(([, v]) => Math.abs(v - rest) < 0.03);
  if (glyph) return `${whole || ""}${glyph[0]}`;
  return String(Math.round(n * 100) / 100);
}
export function scaleQty(text: string, factor: number): string {
  const n = parseQty(text);
  return n === null || factor === 1 ? text : formatQty(n * factor);
}

const UNITS = "cups?|tbsps?|tsps?|tablespoons?|teaspoons?|g|kg|grams?|ml|l|litres?|liters?|oz|lbs?|pounds?|cloves?|slices?|cans?|pinch(?:es)?|handfuls?|sticks?|bunch(?:es)?|pieces?";
/** Turns a pasted line such as "1 1/2 cups flour" into its parts. */
export function parseIngredient(line: string): Omit<Ingredient, "id"> | null {
  const t = line.replace(/^\s*[-*•·]\s*/, "").trim();
  if (!t) return null;
  const m = t.match(new RegExp(`^(\\d+\\s+\\d+\\/\\d+|\\d+\\/\\d+|\\d+(?:\\.\\d+)?\\s*[½⅓⅔¼¾⅛]?|[½⅓⅔¼¾⅛])?\\s*(?:(${UNITS})\\b\\.?)?\\s*(?:of\\s+)?(.*)$`, "i"));
  if (!m || !m[3]) return { qty: "", unit: "", name: t };
  return { qty: (m[1] ?? "").trim(), unit: m[2] ?? "", name: m[3].trim() };
}
export const ingredientLabel = (i: Pick<Ingredient, "qty" | "unit" | "name">) => [i.qty, i.unit, i.name].filter(Boolean).join(" ").trim();

/** One step per line, without the numbers people type in front. */
export const stepsFrom = (text: string) =>
  String(text ?? "").split(/\n+/).map((s) => s.replace(/^\s*(?:step\s*)?\d+\s*[.):]\s*/i, "").replace(/^[-*•]\s*/, "").trim()).filter(Boolean);

/** Finds a cooking time in a step ("simmer for 10-12 minutes") in seconds, for the kitchen timer. */
export function timerFrom(step: string): number | null {
  const m = step.match(/(\d+)(?:\s*(?:-|–|to)\s*(\d+))?\s*(seconds?|secs?|minutes?|mins?|hours?|hrs?)\b/i);
  if (!m) return null;
  const n = Number(m[2] ?? m[1]), unit = m[3].toLowerCase();
  return n * (unit.startsWith("s") ? 1 : unit.startsWith("m") ? 60 : 3600);
}

const AISLE_WORDS: [string, string[]][] = [
  ["Pantry Staples", ["black pepper", "peppercorn", "coconut milk", "peanut butter", "tomato paste", "tomato sauce", "stock", "broth", "onion powder", "garlic powder"]],
  ["Produce", ["onion", "garlic", "tomato", "spinach", "lemon", "lime", "lettuce", "carrot", "pepper", "vegetable", "potato", "cucumber", "broccoli", "ginger", "chilli", "coriander", "parsley", "basil", "mushroom", "apple", "banana", "strawberr", "blueberr", "raspberr", "berries", "avocado", "cabbage", "eggplant", "aubergine", "courgette", "zucchini"]],
  ["Dairy & Eggs", ["milk", "cheese", "egg", "butter", "yogurt", "yoghurt", "cream", "ghee", "paneer"]],
  ["Meat & Fish", ["chicken", "beef", "pork", "fish", "salmon", "meat", "shrimp", "prawn", "steak", "bacon", "mutton", "lamb", "hilsa", "tuna", "mince"]],
  ["Pantry Staples", ["flour", "sugar", "salt", "oil", "rice", "pasta", "noodle", "bean", "bread", "sauce", "spice", "honey", "vanilla", "lentil", "dal", "cumin", "turmeric", "oats", "vinegar", "cocoa", "chocolate", "baking"]],
];
export const aisleFor = (name: string) => AISLE_WORDS.find(([, words]) => words.some((w) => new RegExp(`\\b${w}`, "i").test(name)))?.[0] ?? "Other";

export interface ListItem { id: string; name: string; category: string; is_checked: boolean }
export interface ListLine { key: string; label: string; category: string; ids: string[]; checked: boolean }
/** Adds up matching items, so "1 cup rice" and "2 cups rice" show as "3 cups rice". */
export function combineItems(items: ListItem[]): ListLine[] {
  const lines = new Map<string, ListLine & { qty: number | null; unit: string; name: string }>();
  for (const item of items) {
    const p = parseIngredient(item.name) ?? { qty: "", unit: "", name: item.name };
    const unit = p.unit.toLowerCase().replace(/s$/, ""), qty = parseQty(p.qty);
    const key = `${unit}|${p.name.toLowerCase()}|${qty === null ? "none" : "sum"}`;
    const line = lines.get(key);
    if (!line) { lines.set(key, { key, label: item.name, category: AISLES.includes(item.category) ? item.category : "Other", ids: [item.id], checked: item.is_checked, qty, unit: p.unit, name: p.name }); continue; }
    line.ids.push(item.id);
    line.checked = line.checked && item.is_checked;
    if (qty !== null && line.qty !== null) {
      line.qty += qty;
      if (p.unit.length > line.unit.length) line.unit = p.unit;
      line.label = ingredientLabel({ qty: formatQty(line.qty), unit: line.unit, name: line.name });
    }
  }
  return [...lines.values()];
}
