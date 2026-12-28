import { redirect } from "next/navigation";
import { NoticeProvider } from "@/components/Notice";
import { createClient } from "@/lib/supabase/server";
import Header from "./Header";

export default async function DashboardLayout({ children }: { children: React.ReactNode }) {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) redirect("/login");
  return (
    <NoticeProvider>
      <a href="#main" className="sr-only focus:not-sr-only focus:fixed focus:left-3 focus:top-3 focus:z-50 btn">Skip to content</a>
      <Header email={user.email ?? ""} />
      <main id="main" className="mx-auto max-w-7xl px-4 pb-28 pt-6 sm:px-6 md:pb-12 md:pt-10">{children}</main>
    </NoticeProvider>
  );
}
