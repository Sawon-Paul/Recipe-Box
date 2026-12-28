"use client";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { BookOpen, CalendarDays, ChefHat, LogOut, ShoppingBasket } from "lucide-react";
import { createClient } from "@/lib/supabase/client";

const TABS = [
  { href: "/dashboard", label: "Recipes", icon: BookOpen },
  { href: "/dashboard/meal-planner", label: "Planner", icon: CalendarDays },
  { href: "/dashboard/shopping-list", label: "Shopping", icon: ShoppingBasket },
  { href: "/dashboard/AI-Chef", label: "AI Chef", icon: ChefHat },
];

export default function Header({ email }: { email: string }) {
  const path = usePathname(), router = useRouter();
  const current = (href: string) => (href === "/dashboard" ? !TABS.slice(1).some((t) => path.startsWith(t.href)) : path.startsWith(href));
  const logout = async () => { await createClient().auth.signOut(); router.replace("/login"); router.refresh(); };
  return (
    <>
      <header className="no-print border-b border-edge bg-card">
        <div className="mx-auto flex h-16 max-w-7xl items-center gap-8 px-4 sm:px-6">
          <Link href="/dashboard" className="font-display text-xl font-bold text-leaf">Recipe Box</Link>
          <nav aria-label="Main" className="hidden h-full gap-6 md:flex">
            {TABS.map((t) => <Link key={t.href} href={t.href} aria-current={current(t.href) ? "page" : undefined} className="flex h-full items-center border-b-[3px] border-transparent pt-[3px] font-medium hover:text-leaf aria-[current]:border-rule">{t.label}</Link>)}
          </nav>
          <span className="ml-auto hidden truncate text-sm text-soft lg:block">{email}</span>
          <button onClick={logout} className="icon-btn ml-auto lg:ml-0" aria-label="Log out" title="Log out"><LogOut size={20} /></button>
        </div>
      </header>
      <nav aria-label="Main" className="no-print fixed inset-x-0 bottom-0 z-40 grid grid-cols-4 border-t border-edge bg-card pb-[env(safe-area-inset-bottom)] md:hidden">
        {TABS.map(({ href, label, icon: Icon }) => <Link key={href} href={href} aria-current={current(href) ? "page" : undefined} className="flex flex-col items-center gap-0.5 border-t-[3px] border-transparent py-2 text-xs font-medium aria-[current]:border-rule aria-[current]:text-leaf"><Icon size={22} aria-hidden />{label}</Link>)}
      </nav>
    </>
  );
}
