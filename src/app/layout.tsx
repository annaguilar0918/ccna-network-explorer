// src/app/layout.tsx
import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "CCNA Network Explorer | CCNA 1, 2 & 3 Interactive Study Lab",
  description: "Hands-on CCNA 200-301 curriculum covering ITN, SRWE, and ENSA with interactive CLI drills and subnetting tools.",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" className="dark">
      <body className="min-h-screen bg-slate-950 text-slate-100 antialiased">
        <main className="min-h-screen overflow-x-hidden">{children}</main>
      </body>
    </html>
  );
}