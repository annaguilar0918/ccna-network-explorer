// src/app/layout.tsx
import type { Metadata } from "next";
import { Space_Grotesk, JetBrains_Mono } from "next/font/google";
import "./globals.css";

const spaceGrotesk = Space_Grotesk({
  subsets: ["latin"],
  weight: ["500", "600", "700"],
  variable: "--font-space-grotesk",
  display: "swap",
});

const jetbrainsMono = JetBrains_Mono({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-jetbrains-mono",
  display: "swap",
});

export const metadata: Metadata = {
  title: "CCNA Network Explorer | CCNA 1, 2 & 3 Interactive Study Lab",
  description:
    "Hands-on CCNA 200-301 curriculum covering ITN, SRWE, and ENSA with interactive protocol visualizations, CLI drills, and subnetting tools.",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html
      lang="en"
      className={`dark bg-[#0F172A] ${spaceGrotesk.variable} ${jetbrainsMono.variable}`}
    >
      <body className="min-h-screen bg-[#0F172A] text-[#E2E8F0] font-sans antialiased">
        <main className="min-h-screen bg-[#0F172A] text-[#E2E8F0] overflow-x-clip">
          {children}
        </main>
      </body>
    </html>
  );
}
