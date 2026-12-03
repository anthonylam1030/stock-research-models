import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "CNOOC Research",
  description: "中海油股東回報、油價敏感度與自動市場報價儀表板。",
  icons: {
    icon: "/oil-research-logo.svg",
    shortcut: "/oil-research-logo.svg",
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
