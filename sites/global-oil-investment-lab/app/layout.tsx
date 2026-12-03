import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Global Oil Investment Lab",
  description: "CNOOC、Petrobras、ConocoPhillips 與 Occidental 的盈利、估值及油價敏感度分析。",
  other: {
    "codex-preview": "development",
  },
  icons: {
    icon: "/favicon.svg",
    shortcut: "/favicon.svg",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="zh-HK">
      <body className="antialiased">{children}</body>
    </html>
  );
}
