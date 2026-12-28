"use client";
import { useSyncExternalStore } from "react";
import RecipeForm from "@/components/RecipeForm";

// AI Chef leaves its recipe in this browser tab so the user can check it before saving.
const never = () => () => {};
export default function AddRecipe({ useDraft }: { useDraft: boolean }) {
  const saved = useSyncExternalStore(never, () => sessionStorage.getItem("recipe-draft") ?? "", () => null);
  if (saved === null) return null;
  let recipe;
  try { recipe = useDraft && saved ? JSON.parse(saved) : undefined; } catch { recipe = undefined; }
  return <RecipeForm recipe={recipe} />;
}
