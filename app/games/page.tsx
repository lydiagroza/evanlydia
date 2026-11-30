import { GamesList } from "./GamesList";
import { listResults } from "@/lib/store";

export const dynamic = "force-dynamic";

export default async function GamesPage() {
  return <GamesList results={await listResults()} />;
}
