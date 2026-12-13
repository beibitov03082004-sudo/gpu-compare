import type { Metadata } from "next";
import "./globals.css";
export const metadata: Metadata = { title: "Сравнение видеокарт", description: "Каталог видеокарт и сравнение по индексу силы" };
export default function RootLayout({ children }: { children: React.ReactNode }) {
  return <html lang="ru"><body className="min-h-screen bg-graphite text-ink antialiased">{children}</body></html>;
}
