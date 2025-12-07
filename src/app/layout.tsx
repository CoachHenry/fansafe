import type { Metadata } from "next";
import { Navbar } from "@/components/layout";
import "./globals.css";

export const metadata: Metadata = {
  title: "FanSafe - Safe K-pop Merchandise Trading",
  description: "AI-powered fraud detection for international K-pop fans",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" data-theme="light">
      <body>
        <Navbar />
        {children}
      </body>
    </html>
  );
}
