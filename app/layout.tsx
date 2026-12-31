import type { Metadata, Viewport } from "next";
import { IBM_Plex_Mono, Roboto } from "next/font/google";
import type { ReactNode } from "react";
import { siteName } from "@/lib/site";
import "./globals.css";

const roboto = Roboto({ subsets: ["latin"], variable: "--roboto" });

const plexMono = IBM_Plex_Mono({
  subsets: ["latin"],
  weight: ["400", "600"],
  variable: "--plex-mono",
});

export const metadata: Metadata = {
  title: siteName,
  openGraph: { title: siteName },
};

export const viewport: Viewport = {
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#ffffff" },
    { media: "(prefers-color-scheme: dark)", color: "#181715" },
  ],
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en" className={`${roboto.variable} ${plexMono.variable}`}>
      <body>{children}</body>
    </html>
  );
}
