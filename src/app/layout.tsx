import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Uma noite de brasilidades",
  description: "Um convite para celebrar a vida, com samba, boas histórias e gente querida.",
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return <html lang="pt-BR"><body>{children}</body></html>;
}
