import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Spend Sense",
  description: "Private savings goals and spending management",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
