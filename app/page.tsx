import { Dashboard } from "@/components/Dashboard";
import { listResults } from "@/lib/store";

export const dynamic = "force-dynamic";

export default async function Home({ searchParams }: { searchParams: Promise<{ game?: string }> }) {
  const { game } = await searchParams;
  let results;
  try {
    results = await listResults();
  } catch (e) {
    return (
      <div className="card">
        <h2>Couldn't load results</h2>
        <p className="muted">{(e as Error).message}</p>
      </div>
    );
  }
  return <Dashboard results={results} game={game ?? null} />;
}
