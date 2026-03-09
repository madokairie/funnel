import type { Metadata } from "next";
import { Poppins, Noto_Sans_JP, JetBrains_Mono } from "next/font/google";
import "./globals.css";

const poppins = Poppins({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-poppins",
  display: "swap",
});

const notoSansJP = Noto_Sans_JP({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-noto-sans-jp",
  display: "swap",
});

const jetbrainsMono = JetBrains_Mono({
  subsets: ["latin"],
  weight: ["400"],
  variable: "--font-jetbrains-mono",
  display: "swap",
});

export const metadata: Metadata = {
  title: "Funnel Designer by Madoka",
  description:
    "100社分析データに基づくセールスファネル設計ツール。最適なファネル構造を推薦し、プロフェッショナルなPDFレポートを生成します。",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="ja"
      className={`${poppins.variable} ${notoSansJP.variable} ${jetbrainsMono.variable}`}
    >
      <body className="min-h-dvh bg-background antialiased">
        {children}
      </body>
    </html>
  );
}
