import type { Metadata, Viewport } from "next";
import { Nunito, Pixelify_Sans } from "next/font/google";
import { Nav } from "@/components/Nav";
import { PLAYERS } from "@/lib/players";
import "./globals.css";

const body = Nunito({ subsets: ["latin"], variable: "--font-body" });
const pixel = Pixelify_Sans({ subsets: ["latin"], variable: "--font-pixel" });

export const metadata: Metadata = {
  title: `${PLAYERS[0]} ♡ ${PLAYERS[1]}`,
  description: "Our daily puzzle showdown",
};

export const viewport: Viewport = { width: "device-width", initialScale: 1 };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${body.variable} ${pixel.variable}`}>
      <body>
        <div className="wrap">
          <header className="top">
            <div className="doodles" aria-hidden>
              <span>🎮</span>
              <span>📚</span>
              <span>🎧</span>
              <span>🎨</span>
              <span>🧩</span>
            </div>
            <a href="/" className="brand">
              <span className="title">
                <span className="p1">{PLAYERS[0]}</span>
                <span className="heart" aria-label="and">♥</span>
                <span className="p2">{PLAYERS[1]}</span>
              </span>
              <span className="tagline">our daily puzzle showdown</span>
            </a>
            <Nav />
          </header>
          {children}
          <footer>made with ♡ for two puzzle nerds</footer>
        </div>
      </body>
    </html>
  );
}
