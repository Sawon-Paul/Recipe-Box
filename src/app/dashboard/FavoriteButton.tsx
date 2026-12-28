"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { Heart } from "lucide-react";
import { useNotice } from "@/components/Notice";
import { recipeService } from "@/services/recipeService";

export default function FavoriteButton({ id, title, initial }: { id: string; title: string; initial: boolean }) {
  const [on, setOn] = useState(initial), [busy, setBusy] = useState(false);
  const router = useRouter(), notice = useNotice();
  const toggle = async () => {
    if (busy) return;
    setBusy(true); setOn(!on);
    try { await recipeService.setFavorite(id, !on); router.refresh(); } catch { setOn(on); notice("Couldn't save that. Please try again."); }
    setBusy(false);
  };
  return <button className="icon-btn no-print" onClick={toggle} aria-pressed={on} aria-label={`Favourite ${title}`}><Heart size={21} className={on ? "fill-rule text-rule" : "text-soft"} /></button>;
}
