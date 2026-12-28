import { createClient } from "@/lib/supabase/client";
import { aisleFor, ingredientLabel, type ListItem } from "@/lib/recipes";
import { mealPlanService } from "./mealPlanService";
import { currentUserId, recipeService } from "./recipeService";

export type ShoppingListItem = ListItem & { meal_plan_id?: string | null };
const supabase = createClient();

export const shoppingListService = {
  async list() {
    const { data, error } = await supabase.from("shopping_list_items").select("*").eq("user_id", await currentUserId()).order("created_at");
    if (error) throw error;
    return data as ShoppingListItem[];
  },
  async add(name: string) {
    const { data, error } = await supabase.from("shopping_list_items").insert({ user_id: await currentUserId(), name, category: aisleFor(name) }).select().single();
    if (error) throw error;
    return data as ShoppingListItem;
  },
  async setChecked(ids: string[], is_checked: boolean) {
    const { error } = await supabase.from("shopping_list_items").update({ is_checked }).in("id", ids);
    if (error) throw error;
  },
  async remove(ids: string[]) {
    if (!ids.length) return;
    const { error } = await supabase.from("shopping_list_items").delete().in("id", ids);
    if (error) throw error;
  },
  /** Makes the list match the planned meals: adds what is missing and drops what a changed recipe no longer needs. */
  async syncFromMealPlan(start: string, end: string) {
    const [user_id, plans, recipes, existing] = await Promise.all([currentUserId(), mealPlanService.list(start, end), recipeService.list(), this.list()]);
    const byId = new Map(recipes.map((r) => [r.id, r]));
    const add: object[] = [], drop: string[] = [];
    for (const plan of plans) {
      const recipe = byId.get(plan.recipeId);
      if (!recipe) continue;
      // The database allows each ingredient once per planned meal, so repeats inside a recipe are skipped.
      const wanted = new Map((recipe.ingredients ?? []).filter((i) => i?.name).map((i) => [ingredientLabel(i).toLowerCase(), i]));
      const have = existing.filter((i) => i.meal_plan_id === plan.id);
      const haveNames = new Set(have.map((i) => i.name.toLowerCase()));
      for (const [key, i] of wanted) if (!haveNames.has(key)) add.push({ user_id, name: ingredientLabel(i), category: aisleFor(i.name), meal_plan_id: plan.id });
      drop.push(...have.filter((i) => !wanted.has(i.name.toLowerCase())).map((i) => i.id));
    }
    await this.remove(drop);
    if (add.length) {
      const { error } = await supabase.from("shopping_list_items").insert(add);
      if (error) throw error;
    }
    return { added: add.length, meals: plans.length };
  },
};
