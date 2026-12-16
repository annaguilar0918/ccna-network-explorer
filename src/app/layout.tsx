// src/app/layout.tsx
import type { Metadata } from "next";
import "./globals.css";
import Sidebar from "@/components/sidebar";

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
        <div className="flex flex-col lg:flex-row">
          <Sidebar />
          <main className="flex-1 overflow-x-hidden">{children}</main>
        </div>
      </body>
    </html>
  );
}