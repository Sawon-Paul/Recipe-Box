"use client";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { ImagePlus, Plus, Trash2 } from "lucide-react";
import { messageFrom, useNotice } from "@/components/Notice";
import { CATEGORIES, parseIngredient, type Ingredient, type Recipe } from "@/lib/recipes";
import { recipeService } from "@/services/recipeService";

const row = (i: Partial<Ingredient> = {}): Ingredient => ({ qty: "", unit: "", name: "", ...i, id: crypto.randomUUID() });

/** Used for both adding and editing. Pass a recipe with no id to start from a draft, such as one from AI Chef. */
export default function RecipeForm({ recipe }: { recipe?: Partial<Recipe> }) {
  const router = useRouter(), notice = useNotice(), editing = !!recipe?.id;
  const [form, setForm] = useState({ title: recipe?.title ?? "", cooking_time: recipe?.cooking_time ?? "", servings: String(recipe?.servings ?? ""), category: recipe?.category ?? "Dinner", instructions: recipe?.instructions ?? "" });
  const [items, setItems] = useState<Ingredient[]>(() => (recipe?.ingredients?.length ? recipe.ingredients.map(row) : [row(), row(), row()]));
  const [paste, setPaste] = useState(""), [photo, setPhoto] = useState<File | null | undefined>(undefined), [preview, setPreview] = useState(recipe?.image_url || "");
  const [busy, setBusy] = useState(false), [dirty, setDirty] = useState(false), [error, setError] = useState("");

  useEffect(() => {
    if (!dirty) return;
    const warn = (e: BeforeUnloadEvent) => e.preventDefault();
    addEventListener("beforeunload", warn); return () => removeEventListener("beforeunload", warn);
  }, [dirty]);
  useEffect(() => () => { if (preview.startsWith("blob:")) URL.revokeObjectURL(preview); }, [preview]);

  const field = (key: keyof typeof form) => ({ value: form[key], onChange: (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => { setDirty(true); setForm({ ...form, [key]: e.target.value }); } });
  const edit = (id: string, key: "qty" | "unit" | "name", value: string) => { setDirty(true); setItems(items.map((i) => (i.id === id ? { ...i, [key]: value } : i))); };
  const addPasted = () => {
    const found = paste.split("\n").map(parseIngredient).filter((i) => i !== null).map(row);
    if (!found.length) return;
    setItems([...items.filter((i) => i.name.trim()), ...found]); setPaste(""); setDirty(true);
  };
  const pick = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]; e.target.value = "";
    if (!file) return;
    if (!file.type.startsWith("image/") || file.size > 15e6) return setError("Choose a picture smaller than 15 MB.");
    setError(""); setDirty(true); setPhoto(file); setPreview(URL.createObjectURL(file));
  };
  const save = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.title.trim()) return setError("Give the recipe a name.");
    setBusy(true); setError("");
    const draft = { ...form, title: form.title.trim(), ingredients: items.filter((i) => i.name.trim()).map((i) => ({ ...i, name: i.name.trim() })) };
    try {
      const saved = editing ? await recipeService.update(recipe!.id!, draft, photo) : await recipeService.add(draft, photo);
      sessionStorage.removeItem("recipe-draft"); setDirty(false);
      notice(editing ? "Changes saved" : "Recipe saved"); router.push(`/dashboard/recipe/${saved.id}`); router.refresh();
    } catch (err) { setError(messageFrom(err, "Couldn't save the recipe. Your text is still here, so please try again.")); setBusy(false); }
  };
  const remove = async () => {
    if (!confirm(`Delete "${recipe!.title}"? This also removes it from your meal plan.`)) return;
    setBusy(true);
    try { await recipeService.remove(recipe!.id!); setDirty(false); notice("Recipe deleted"); router.push("/dashboard"); router.refresh(); }
    catch { setError("Couldn't delete the recipe. Please try again."); setBusy(false); }
  };

  return (
    <form onSubmit={save} className="index-card mx-auto max-w-4xl space-y-8 p-5 sm:p-9">
      <h1 className="red-rule pb-3 text-3xl sm:text-4xl">{editing ? "Edit recipe" : "Add a recipe"}</h1>
      <label className="block"><span className="field-label">Name</span><input className="field text-lg" required maxLength={120} placeholder="Chicken biryani" {...field("title")} /></label>
      <div className="grid gap-5 sm:grid-cols-3">
        <label><span className="field-label">Cooking time</span><input className="field" placeholder="1 h 30 min" {...field("cooking_time")} /></label>
        <label><span className="field-label">Servings</span><input className="field" placeholder="4" {...field("servings")} /></label>
        <label><span className="field-label">Meal</span><select className="field" {...field("category")}>{CATEGORIES.map((c) => <option key={c}>{c}</option>)}</select></label>
      </div>
      <fieldset>
        <legend className="field-label">Ingredients</legend>
        <ul className="space-y-2">
          {items.map((i, n) => (
            <li key={i.id} className="grid grid-cols-[4rem_5rem_1fr_auto] gap-2 sm:grid-cols-[6rem_7rem_1fr_auto]">
              <input className="field" aria-label={`Amount ${n + 1}`} placeholder="2" value={i.qty} onChange={(e) => edit(i.id, "qty", e.target.value)} />
              <input className="field" aria-label={`Unit ${n + 1}`} placeholder="cups" value={i.unit} onChange={(e) => edit(i.id, "unit", e.target.value)} />
              <input className="field" aria-label={`Ingredient ${n + 1}`} placeholder="rice" value={i.name} onChange={(e) => edit(i.id, "name", e.target.value)} />
              <button type="button" className="icon-btn text-soft" aria-label={`Remove ${i.name || `ingredient ${n + 1}`}`} onClick={() => { setDirty(true); setItems(items.filter((x) => x.id !== i.id)); }}><Trash2 size={18} /></button>
            </li>
          ))}
        </ul>
        <button type="button" className="btn btn-plain mt-3" onClick={() => setItems([...items, row()])}><Plus size={18} aria-hidden /> Add a line</button>
        <details className="mt-4"><summary className="w-fit cursor-pointer font-semibold text-leaf">Paste a whole list</summary>
          <label className="mt-2 block"><span className="sr-only">Ingredients, one per line</span><textarea className="field" rows={5} placeholder={"2 cups rice\n500 g chicken\n3 onions"} value={paste} onChange={(e) => setPaste(e.target.value)} /></label>
          <button type="button" className="btn btn-plain mt-2" disabled={!paste.trim()} onClick={addPasted}>Add these</button>
        </details>
      </fieldset>
      <label className="block"><span className="field-label">Method, one step per line</span><textarea className="field leading-relaxed" rows={9} placeholder={"Soak the rice for 30 minutes.\nFry the onions until golden."} {...field("instructions")} /></label>
      <div>
        <p className="field-label">Photo (optional)</p>
        {/* eslint-disable-next-line @next/next/no-img-element -- local preview of a file that isn't uploaded yet */}
        {preview && <img src={preview} alt="Preview of the recipe photo" className="mb-3 max-h-56 rounded-md" />}
        <div className="flex flex-wrap gap-2">
          <label className="btn btn-plain cursor-pointer has-focus-visible:outline-3 has-focus-visible:outline-leaf"><ImagePlus size={18} aria-hidden /> {preview ? "Change photo" : "Choose a photo"}<input type="file" accept="image/*" className="sr-only" onChange={pick} /></label>
          {preview && <button type="button" className="btn btn-plain" onClick={() => { setPreview(""); setPhoto(editing ? null : undefined); setDirty(true); }}>Remove photo</button>}
        </div>
      </div>
      {error && <p role="alert" className="rounded-md border border-[#dba79f] bg-[#fdf1ef] px-4 py-3 font-medium text-[#8d2214]">{error}</p>}
      <div className="flex flex-wrap gap-3">
        <button className="btn" disabled={busy}>{busy ? "Saving…" : editing ? "Save changes" : "Save recipe"}</button>
        <button type="button" className="btn btn-plain" onClick={() => router.back()}>Cancel</button>
        {editing && <button type="button" className="btn btn-danger sm:ml-auto" disabled={busy} onClick={remove}>Delete recipe</button>}
      </div>
    </form>
  );
}
