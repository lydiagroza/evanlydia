import type { MetadataRoute } from "next";
import { PLAYERS } from "@/lib/players";

// Lets you install the site on your phone. On Android, the installed app then
// shows up in the share sheet, so "Share" in a game can send straight here.
export default function manifest(): MetadataRoute.Manifest {
  return {
    name: `${PLAYERS[0]} vs ${PLAYERS[1]}`,
    short_name: "Scoreboard",
    start_url: "/",
    display: "standalone",
    background_color: "#f6f5f1",
    theme_color: "#191919",
    icons: [{ src: "/icon.svg", sizes: "any", type: "image/svg+xml" }],
    share_target: {
      action: "/submit",
      method: "GET",
      params: { title: "title", text: "text", url: "url" },
    },
  } as MetadataRoute.Manifest;
}
