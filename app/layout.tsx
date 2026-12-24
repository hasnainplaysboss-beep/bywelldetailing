import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Bywell Detailing | Professional Valeting & Detailing",
  description: "Professional car valeting and detailing. Book your Bywell Detailing appointment online.",
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return <html lang="en"><body>{children}</body></html>;
}