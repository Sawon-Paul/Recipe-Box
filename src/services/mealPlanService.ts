import { createClient } from "@/lib/supabase/client";
import type { MealPlanItem } from "@/types/mealPlan";
import { currentUserId } from "./recipeService";

const supabase = createClient();
type Row = { id: string; recipe_id: string; day: MealPlanItem["day"]; date: string; meal_type: MealPlanItem["mealType"]; order: number };
const fromRow = (r: Row): MealPlanItem => ({ id: r.id, recipeId: r.recipe_id, day: r.day, date: r.date, mealType: r.meal_type, order: r.order });

export const mealPlanService = {
  async list(start: string, end: string) {
    const { data, error } = await supabase.from("meal_plans").select("*").eq("user_id", await currentUserId()).gte("date", start).lte("date", end).order("order");
    if (error) throw error;
    return (data as Row[]).map(fromRow);
  },
  async add(items: Omit<MealPlanItem, "id">[]) {
    const user_id = await currentUserId();
    const { data, error } = await supabase.from("meal_plans").insert(items.map((i) => ({ user_id, recipe_id: i.recipeId, day: i.day, date: i.date, meal_type: i.mealType, order: i.order }))).select();
    if (error) throw error;
    return (data as Row[]).map(fromRow);
  },
  async remove(id: string) {
    const { error } = await supabase.from("meal_plans").delete().eq("id", id);
    if (error) throw error;
  },
  /** Clears only the given dates, never the user's other weeks. */
  async clearRange(start: string, end: string) {
    const { error } = await supabase.from("meal_plans").delete().eq("user_id", await currentUserId()).gte("date", start).lte("date", end);
    if (error) throw error;
  },
};
