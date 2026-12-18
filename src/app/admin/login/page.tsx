import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { getSession } from "@/lib/auth";
import { getSettings } from "@/lib/settings";
import { Logo } from "@/components/site/Logo";
import { LoginForm } from "./LoginForm";

export const metadata: Metadata = { title: "Admin login", robots: { index: false } };

export default async function LoginPage() {
  if (await getSession()) redirect("/admin");
  const st = await getSettings();
  return (
    <div className="flex min-h-screen items-center justify-center bg-gradient-to-br from-ink-950 via-ink-900 to-brand-900 p-4">
      <div className="w-full max-w-md rounded-3xl bg-white p-8 shadow-2xl md:p-10">
        <div className="mb-8 flex justify-center"><Logo logoUrl={st.s("logoUrl")} name={st.s("schoolShortName")} place={st.s("campusName")} /></div>
        <h1 className="text-center text-2xl font-bold text-ink-900">Admin Panel</h1>
        <p className="mb-8 mt-1 text-center text-sm text-ink-500">Sign in to update the website.</p>
        <LoginForm />
      </div>
    </div>
  );
}
