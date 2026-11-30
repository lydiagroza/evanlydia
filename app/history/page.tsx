import { HistoryList } from "./HistoryList";
import { listResults } from "@/lib/store";

export const dynamic = "force-dynamic";

export default async function HistoryPage() {
  return <HistoryList initial={await listResults()} />;
}
