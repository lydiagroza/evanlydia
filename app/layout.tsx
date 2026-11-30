import type { Metadata, Viewport } from "next";
import { Nav } from "@/components/Nav";
import { PLAYERS } from "@/lib/players";
import "./globals.css";

export const metadata: Metadata = {
  title: `${PLAYERS[0]} vs ${PLAYERS[1]}`,
  description: "Daily puzzle game scoreboard",
};

export const viewport: Viewport = { width: "device-width", initialScale: 1 };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>
        <div className="wrap">
          <header className="top">
            <a href="/" className="brand">
              <span className="p1">{PLAYERS[0]}</span> vs <span className="p2">{PLAYERS[1]}</span>
            </a>
            <Nav />
          </header>
          {children}
        </div>
      </body>
    </html>
  );
}
