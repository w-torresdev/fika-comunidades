import type { Metadata } from "next";
import { Newsreader, Plus_Jakarta_Sans, Caveat } from "next/font/google";
import "./globals.css";

const newsreader = Newsreader({
  variable: "--font-newsreader",
  subsets: ["latin"],
  style: ["normal", "italic"],
  axes: ["opsz"],
  display: "swap",
});

const plusJakartaSans = Plus_Jakarta_Sans({
  variable: "--font-plus-jakarta-sans",
  subsets: ["latin"],
  display: "swap",
});

const caveat = Caveat({
  variable: "--font-caveat",
  subsets: ["latin"],
  weight: ["500", "700"],
  display: "swap",
});

export const metadata: Metadata = {
  title: {
    default: "Fika — Rede social de clubes do livro",
    template: "%s | Fika",
  },
  description:
    "Crie ou participe de clubes de leitura, monte sua estante, acompanhe o progresso dos amigos e converse sobre cada capítulo — sem spoilers.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="pt-BR"
      className={`${newsreader.variable} ${plusJakartaSans.variable} ${caveat.variable} h-full antialiased`}
    >
      <body className="paper-texture min-h-full flex flex-col bg-paper text-ink-strong">{children}</body>
    </html>
  );
}
