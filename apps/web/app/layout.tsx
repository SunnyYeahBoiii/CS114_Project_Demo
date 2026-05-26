import type { Metadata, Viewport } from "next";
import { Inter } from "next/font/google";
import "./globals.css";

const inter = Inter({
  subsets: ["latin", "vietnamese"],
  variable: "--font-inter",
});

export const metadata: Metadata = {
  title: "FruitCheck AI",
  description: "Sử dụng AI để nhận biết tình trạng của trái cây một cách nhanh chóng và chính xác.",
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="vi" className={`${inter.variable}`}>
      <body className="min-h-screen bg-slate-100 text-text-primary antialiased">
        {children}
      </body>
    </html>
  );
}
