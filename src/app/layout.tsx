import type { Metadata } from "next";
import { Cairo } from "next/font/google";
import "./globals.css";

const cairo = Cairo({
  subsets: ["arabic", "latin"],
  weight: ["400", "500", "600", "700", "800"],
  variable: "--font-cairo",
});

export const metadata: Metadata = {
  title: "Mizan AI | المدير المالي الذكي ورادار كشف النزيف للمشاريع الصغيرة",
  description:
    "حوّل فواتيرك ومبيعاتك اليومية على واتساب إلى لوحة مدير مالي تكشف الهدر، تفصل الضريبة، وتحمي الكاش في 22 دولة عربية وتركيا.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="ar" dir="rtl" className={cairo.variable}>
      <body className="font-sans bg-slate-950 text-slate-100 antialiased selection:bg-emerald-500/30">
        {children}
      </body>
    </html>
  );
}