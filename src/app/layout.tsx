import type { Metadata } from "next";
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
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
