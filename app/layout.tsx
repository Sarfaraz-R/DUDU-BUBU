import type { Metadata } from "next";
import { anniversary } from "@/config/anniversary";
import "./globals.css";

const [duduName, bubuName] = anniversary.coupleNames;

export const metadata: Metadata = {
  title: `${duduName} & ${bubuName} | Our First Anniversary`,
  description: `A little surprise from ${duduName} to his ${bubuName}: one year of love, laughter, and our favorite little memories.`,
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
