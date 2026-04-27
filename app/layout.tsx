import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "MIFAL Layer Strategy",
  description: "Agent-factory competitive intelligence: layer maturity, commoditization timing, and MIFAL positioning",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
