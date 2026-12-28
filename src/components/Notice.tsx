"use client";
import { createContext, useCallback, useContext, useRef, useState } from "react";

type Show = (text: string, action?: { label: string; run: () => void }) => void;
const Ctx = createContext<Show>(() => {});
export const useNotice = () => useContext(Ctx);

/** Short messages at the bottom of the screen, announced to screen readers. */
export function NoticeProvider({ children }: { children: React.ReactNode }) {
  const [note, setNote] = useState<{ text: string; action?: { label: string; run: () => void } } | null>(null);
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);
  const show = useCallback<Show>((text, action) => {
    clearTimeout(timer.current);
    setNote({ text, action });
    timer.current = setTimeout(() => setNote(null), action ? 8000 : 5000);
  }, []);
  return (
    <Ctx.Provider value={show}>
      {children}
      <div role="status" className="no-print fixed inset-x-4 bottom-24 z-50 flex justify-center pointer-events-none md:bottom-6">
        {note && (
          <div className="pointer-events-auto flex items-center gap-4 rounded-md bg-ink px-4 py-3 text-white shadow-lg">
            {note.text}
            {note.action && <button className="font-semibold text-lime underline underline-offset-4" onClick={() => { note.action!.run(); setNote(null); }}>{note.action.label}</button>}
          </div>
        )}
      </div>
    </Ctx.Provider>
  );
}
export const messageFrom = (error: unknown, fallback: string) => (error instanceof Error && error.message.startsWith("Your session") ? error.message : fallback);
