"use client";
import { useEffect, useState } from "react";
import { addDays, addWeeks, format, startOfWeek } from "date-fns";
import { Copy, RefreshCw, X } from "lucide-react";
import { messageFrom, useNotice } from "@/components/Notice";
import { AISLES, combineItems, type ListLine } from "@/lib/recipes";
import { shoppingListService, type ShoppingListItem } from "@/services/shoppingListService";

export default function ShoppingListPage() {
  const notice = useNotice(), [items, setItems] = useState<ShoppingListItem[] | null>(null), [failed, setFailed] = useState(false), [tries, setTries] = useState(0);
  const [name, setName] = useState(""), [busy, setBusy] = useState(false), [next, setNext] = useState(false);
  const lines = combineItems(items ?? []), done = lines.filter((l) => l.checked).length;

  useEffect(() => {
    let live = true;
    shoppingListService.list().then((d) => { if (live) { setItems(d); setFailed(false); } }).catch(() => { if (live) setFailed(true); });
    return () => { live = false; };
  }, [tries]);

  const sync = async () => {
    setBusy(true);
    try {
      const start = addWeeks(startOfWeek(new Date(), { weekStartsOn: 1 }), next ? 1 : 0);
      const { added, meals } = await shoppingListService.syncFromMealPlan(format(start, "yyyy-MM-dd"), format(addDays(start, 6), "yyyy-MM-dd"));
      setItems(await shoppingListService.list());
      notice(!meals ? `No meals planned ${next ? "next" : "this"} week yet.` : added ? `Added ${added} ${added === 1 ? "item" : "items"} from ${meals} ${meals === 1 ? "meal" : "meals"}` : "The list already matches your plan.");
    } catch (e) { notice(messageFrom(e, "Couldn't read your meal plan. Please try again.")); }
    setBusy(false);
  };
  const add = async (e: React.FormEvent) => {
    e.preventDefault(); const text = name.trim(); if (!text) return; setName("");
    try { const item = await shoppingListService.add(text); setItems((l) => [...(l ?? []), item]); } catch { setName(text); notice("Couldn't add that. Please try again."); }
  };
  const mark = (ids: string[], v: boolean) => setItems((l) => l!.map((i) => (ids.includes(i.id) ? { ...i, is_checked: v } : i)));
  const toggle = async (l: ListLine) => { mark(l.ids, !l.checked); try { await shoppingListService.setChecked(l.ids, !l.checked); } catch { mark(l.ids, l.checked); notice("Couldn't save that tick. Please try again."); } };
  const remove = async (ids: string[], message: string) => { const before = items; setItems((l) => l!.filter((i) => !ids.includes(i.id))); try { await shoppingListService.remove(ids); notice(message); } catch { setItems(before); notice("Couldn't remove that. Please try again."); } };
  const copy = async () => { try { await navigator.clipboard.writeText(AISLES.flatMap((a) => { const l = lines.filter((x) => x.category === a && !x.checked); return l.length ? [`${a}:`, ...l.map((x) => `- ${x.label}`), ""] : []; }).join("\n").trim()); notice("List copied, ready to send"); } catch { notice("Your browser blocked copying."); } };

  return (
    <div className="mx-auto max-w-3xl">
      <h1 className="mb-5 text-3xl sm:text-4xl">Shopping list</h1>
      <div className="mb-6 flex flex-wrap items-center gap-3">
        <button className="btn" onClick={sync} disabled={busy}><RefreshCw size={18} aria-hidden className={busy ? "animate-spin" : ""} /> Fill from meal plan</button>
        <label className="flex items-center gap-2"><span className="sr-only">Which week</span><select className="field" value={next ? "next" : "this"} onChange={(e) => setNext(e.target.value === "next")}><option value="this">This week</option><option value="next">Next week</option></select></label>
        <button className="btn btn-plain sm:ml-auto" onClick={copy} disabled={done === lines.length}><Copy size={17} aria-hidden /> Copy</button>
      </div>
      <section className="index-card p-5 sm:p-8">
        <div className="red-rule flex items-baseline justify-between pb-3"><h2 className="text-xl">To buy</h2>{lines.length > 0 && <p aria-live="polite" className="text-soft">{done} of {lines.length} in the basket</p>}</div>
        {failed ? <div role="alert" className="py-6"><p className="mb-4">The list didn&rsquo;t load. Check your connection.</p><button className="btn" onClick={() => setTries(tries + 1)}>Try again</button></div>
          : !items ? <div role="status" className="skeleton my-5 h-48"><span className="sr-only">Loading</span></div>
          : !lines.length ? <p className="py-6 text-soft">Nothing to buy. Fill the list from your meal plan, or add an item below.</p>
          : AISLES.map((aisle) => { const inAisle = lines.filter((l) => l.category === aisle); return inAisle.length > 0 && (
            <section key={aisle} className="pt-5"><h3 className="text-leaf">{aisle}</h3>
              <ul className="ruled">{inAisle.map((l) => (
                <li key={l.key} className="flex items-center">
                  <label className={`flex flex-1 items-center gap-3 py-2.5 text-lg ${l.checked ? "text-soft line-through" : ""}`}><input type="checkbox" className="size-5 accent-leaf" checked={l.checked} onChange={() => toggle(l)} />{l.label}</label>
                  <button className="icon-btn text-soft" onClick={() => remove(l.ids, "Item removed")} aria-label={`Remove ${l.label}`}><X size={17} /></button>
                </li>))}
              </ul>
            </section>); })}
        <form onSubmit={add} className="mt-6 flex gap-2"><label className="flex-1"><span className="sr-only">Add an item</span><input className="field" value={name} onChange={(e) => setName(e.target.value)} maxLength={120} placeholder="2 bags coffee beans" /></label><button className="btn" disabled={!name.trim() || !items}>Add</button></form>
      </section>
      {lines.length > 0 && <div className="mt-5 flex flex-wrap gap-3"><button className="btn btn-plain" disabled={!done} onClick={() => remove(lines.filter((l) => l.checked).flatMap((l) => l.ids), "Bought items removed")}>Remove bought items</button><button className="btn btn-danger" onClick={() => confirm("Empty the whole shopping list? Your meal plan stays as it is.") && remove(items!.map((i) => i.id), "List emptied")}>Empty the list</button></div>}
    </div>
  );
}
