"use client";
import { useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { DndContext, DragOverlay, MouseSensor, useDraggable, useDroppable, useSensor, useSensors, type DragEndEvent } from "@dnd-kit/core";
import { addDays, addWeeks, format, isSameDay, startOfWeek } from "date-fns";
import { ChevronLeft, ChevronRight, Copy, Plus, X } from "lucide-react";
import { messageFrom, useNotice } from "@/components/Notice";
import type { Recipe } from "@/lib/recipes";
import { mealPlanService } from "@/services/mealPlanService";
import { recipeService } from "@/services/recipeService";
import { MEAL_TYPES, type DayOfWeek, type MealPlanItem, type MealType } from "@/types/mealPlan";

const iso = (d: Date) => format(d, "yyyy-MM-dd");
type Slot = { date: string; day: DayOfWeek; mealType: MealType };

function DragRecipe({ recipe }: { recipe: Recipe }) {
  const { setNodeRef, listeners, isDragging } = useDraggable({ id: recipe.id, data: { recipe } });
  return <li ref={setNodeRef} {...listeners} className={`cursor-grab truncate py-2.5 ${isDragging ? "opacity-40" : ""}`}>{recipe.title}</li>;
}
function MealSlot({ slot, items, onAdd, onRemove }: { slot: Slot; items: { id: string; recipe: Recipe }[]; onAdd: () => void; onRemove: (id: string) => void }) {
  const { setNodeRef, isOver } = useDroppable({ id: `${slot.date}-${slot.mealType}`, data: slot });
  return (
    <div ref={setNodeRef} className={`border-b border-line px-3 py-2 lg:min-h-28 ${isOver ? "bg-[#dff3d3]" : ""}`}>
      <div className="flex items-center justify-between">
        <span className="text-sm text-soft">{slot.mealType}</span>
        <button className="icon-btn -mr-2 text-leaf" onClick={onAdd} aria-label={`Add to ${slot.day} ${slot.mealType.toLowerCase()}`}><Plus size={18} /></button>
      </div>
      <ul>{items.map(({ id, recipe }) => (
        <li key={id} className="flex items-start gap-1 pb-1.5 font-semibold leading-snug">
          <Link href={`/dashboard/recipe/${recipe.id}`} className="min-w-0 flex-1 break-words hover:underline">{recipe.title}</Link>
          <button className="-my-1 -mr-1 grid size-8 shrink-0 place-items-center text-soft hover:text-rule" onClick={() => onRemove(id)} aria-label={`Remove ${recipe.title} from ${slot.day}`}><X size={15} /></button>
        </li>))}
      </ul>
    </div>
  );
}

export default function MealPlannerPage() {
  const notice = useNotice(), router = useRouter(), adding = useSearchParams().get("add");
  const [recipes, setRecipes] = useState<Recipe[] | null>(null), [plan, setPlan] = useState<MealPlanItem[]>([]), [failed, setFailed] = useState(false), [tries, setTries] = useState(0);
  const [week, setWeek] = useState(() => startOfWeek(new Date(), { weekStartsOn: 1 })), [dragging, setDragging] = useState<Recipe | null>(null);
  const [slot, setSlot] = useState<Slot | null>(null), [search, setSearch] = useState("");
  const dialog = useRef<HTMLDialogElement>(null), sensors = useSensors(useSensor(MouseSensor, { activationConstraint: { distance: 6 } }));
  const days = useMemo(() => Array.from({ length: 7 }, (_, i) => addDays(week, i)), [week]);
  const start = iso(days[0]), end = iso(days[6]), chosen = recipes?.find((r) => r.id === adding);

  useEffect(() => {
    let live = true;
    Promise.all([recipeService.list(), mealPlanService.list(start, end)])
      .then(([r, p]) => { if (live) { setRecipes(r); setPlan(p); setFailed(false); } })
      .catch(() => { if (live) setFailed(true); });
    return () => { live = false; };
  }, [start, end, tries]);

  const add = async (recipe: Recipe, to: Slot) => {
    dialog.current?.close();
    try { const saved = await mealPlanService.add([{ ...to, recipeId: recipe.id, order: plan.length }]); setPlan((p) => [...p, ...saved]); notice(`${recipe.title} added to ${to.day}`); if (adding) router.replace("/dashboard/meal-planner"); }
    catch (e) { notice(messageFrom(e, "Couldn't add that meal. Please try again.")); }
  };
  const open = (to: Slot) => { if (chosen) return add(chosen, to); setSlot(to); setSearch(""); dialog.current?.showModal(); };
  const remove = async (id: string) => {
    const item = plan.find((p) => p.id === id)!;
    setPlan((p) => p.filter((x) => x.id !== id));
    try {
      await mealPlanService.remove(id);
      notice("Meal removed", { label: "Undo", run: async () => { try { const back = await mealPlanService.add([item]); setPlan((p) => [...p, ...back]); } catch { notice("Couldn't undo that."); } } });
    } catch { setPlan((p) => [...p, item]); notice("Couldn't remove that meal. Please try again."); }
  };
  const clear = async () => {
    if (!confirm(`Clear all meals from ${format(days[0], "d MMM")} to ${format(days[6], "d MMM")}? Other weeks stay as they are.`)) return;
    try { await mealPlanService.clearRange(start, end); setPlan([]); notice("Week cleared"); } catch { notice("Couldn't clear the week. Please try again."); }
  };
  const copyLast = async () => {
    try {
      const last = await mealPlanService.list(iso(addDays(week, -7)), iso(addDays(week, -1)));
      if (!last.length) return notice("Last week has no meals to copy.");
      const saved = await mealPlanService.add(last.map((m, i) => ({ ...m, date: iso(addDays(new Date(`${m.date}T00:00:00`), 7)), order: plan.length + i })));
      setPlan((p) => [...p, ...saved]); notice(`${saved.length} ${saved.length === 1 ? "meal" : "meals"} copied from last week`);
    } catch { notice("Couldn't copy last week. Please try again."); }
  };
  const drop = ({ active, over }: DragEndEvent) => { setDragging(null); if (over) add(active.data.current!.recipe, over.data.current as Slot); };
  const matches = (recipes ?? []).filter((r) => r.title.toLowerCase().includes(search.toLowerCase()));

  return (
    <DndContext id="planner" sensors={sensors} onDragStart={(e) => setDragging(e.active.data.current!.recipe)} onDragEnd={drop} onDragCancel={() => setDragging(null)}>
      <div className="mb-5 flex flex-wrap items-center gap-3">
        <h1 className="mr-auto text-3xl sm:text-4xl">Meal planner</h1>
        <button className="btn btn-plain" onClick={copyLast}><Copy size={17} aria-hidden /> Copy last week</button>
        <button className="btn btn-danger" onClick={clear} disabled={!plan.length}>Clear week</button>
      </div>
      <div className="mb-4 flex items-center gap-1">
        <button className="icon-btn" onClick={() => setWeek(addWeeks(week, -1))} aria-label="Previous week"><ChevronLeft /></button>
        <h2 aria-live="polite" className="min-w-44 text-center text-lg">{format(days[0], "d MMM")} to {format(days[6], "d MMM yyyy")}</h2>
        <button className="icon-btn" onClick={() => setWeek(addWeeks(week, 1))} aria-label="Next week"><ChevronRight /></button>
      </div>
      {chosen && <p className="mb-4 rounded-md bg-leaf px-4 py-3 text-white">Choose a slot for <strong>{chosen.title}</strong>: press + on any meal.</p>}
      {failed ? <div role="alert" className="index-card p-8"><p className="mb-4">The planner didn&rsquo;t load. Check your connection.</p><button className="btn" onClick={() => setTries(tries + 1)}>Try again</button></div>
        : !recipes ? <div role="status" className="skeleton h-96"><span className="sr-only">Loading</span></div>
        : <div className="grid gap-6 xl:grid-cols-[1fr_15rem]">
          <div className="index-card grid overflow-hidden lg:grid-cols-7">
            {days.map((d) => (
              <section key={iso(d)} className="border-edge lg:border-l lg:first:border-l-0">
                <h3 className={`red-rule px-3 py-2 ${isSameDay(d, new Date()) ? "bg-[#eef8e6]" : ""}`}>{format(d, "EEE")} <span className="font-sans font-normal text-soft">{format(d, "d MMM")}</span></h3>
                {MEAL_TYPES.map((mealType) => { const s = { date: iso(d), day: format(d, "EEEE") as DayOfWeek, mealType }; return <MealSlot key={mealType} slot={s} onAdd={() => open(s)} onRemove={remove} items={plan.filter((p) => p.date === s.date && p.mealType === mealType).flatMap((p) => { const recipe = recipes.find((r) => r.id === p.recipeId); return recipe ? [{ id: p.id, recipe }] : []; })} />; })}
              </section>
            ))}
          </div>
          <aside className="index-card hidden self-start p-5 xl:block"><h2 className="red-rule pb-2 text-lg">Drag a recipe in</h2><ul className="ruled max-h-[32rem] overflow-y-auto">{recipes.map((r) => <DragRecipe key={r.id} recipe={r} />)}</ul>{!recipes.length && <p className="pt-3 text-soft">No recipes yet.</p>}</aside>
        </div>}
      <DragOverlay>{dragging && <div className="index-card rotate-2 px-4 py-2.5 font-semibold shadow-lg">{dragging.title}</div>}</DragOverlay>
      <dialog ref={dialog} aria-labelledby="pick" className="index-card m-auto w-[min(28rem,calc(100%-2rem))] p-5 backdrop:bg-ink/50">
        <div className="red-rule flex items-center justify-between"><h2 id="pick" className="text-xl">{slot && `${slot.day} ${slot.mealType.toLowerCase()}`}</h2><button className="icon-btn" onClick={() => dialog.current?.close()} aria-label="Close"><X size={20} /></button></div>
        <label className="my-3 block"><span className="sr-only">Find a recipe</span><input type="search" className="field" placeholder="Find a recipe" value={search} onChange={(e) => setSearch(e.target.value)} /></label>
        <ul className="ruled max-h-80 overflow-y-auto">{matches.map((r) => <li key={r.id}><button className="w-full px-1 py-3 text-left hover:bg-counter" onClick={() => slot && add(r, slot)}>{r.title} <span className="text-soft">{r.category}</span></button></li>)}</ul>
        {!matches.length && <p className="py-3 text-soft">No recipe found. <Link href="/dashboard/add-recipe" className="font-semibold text-leaf underline">Add one</Link></p>}
      </dialog>
    </DndContext>
  );
}
