import type { Metadata } from "next";
import { Poppins, Playfair_Display } from "next/font/google";
import { getSettings } from "@/lib/settings";
import "./globals.css";

const body = Poppins({ subsets: ["latin"], weight: ["400", "500", "600", "700"], variable: "--font-body" });
const heading = Playfair_Display({ subsets: ["latin"], weight: ["600", "700", "800"], variable: "--font-heading" });

export const dynamic = "force-dynamic";

export async function generateMetadata(): Promise<Metadata> {
  const st = await getSettings();
  const name = `${st.s("schoolName")}, ${st.s("campusName")}`;
  return {
    title: { default: name, template: `%s | ${st.s("schoolShortName")}` },
    description: st.s("metaDescription"),
    metadataBase: process.env.SITE_URL ? new URL(process.env.SITE_URL) : undefined,
    openGraph: { title: name, description: st.s("metaDescription"), type: "website" },
    icons: { icon: "/icon.svg" },
  };
}

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body className={`${body.variable} ${heading.variable}`}>{children}</body>
    </html>
  );
}
