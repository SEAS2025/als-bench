import { StatusBanner } from "@/components/status-banner";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { loadLiveOrSnapshotStudy } from "@/lib/study";

export const dynamic = "force-dynamic";
export const runtime = "nodejs";

export default async function LiteraturePage() {
  const bundle = await loadLiveOrSnapshotStudy();

  return (
    <>
      <section className="hero">
        <p className="kicker">PubMed</p>
        <h1>Literature</h1>
        <p>
          Recent amyotrophic lateral sclerosis papers. Source: {bundle.origin}
          {bundle.sources.pubmed.ok ? " (live)" : " (fallback)"}.
        </p>
        <StatusBanner />
      </section>

      <Card>
        <CardHeader>
          <CardTitle>{bundle.papers.items.length} papers</CardTitle>
          <CardDescription className="mono">{bundle.papers.query}</CardDescription>
        </CardHeader>
        <CardContent>
          <ul className="list-plain">
            {bundle.papers.items.map((paper) => (
              <li key={paper.pmid}>
                <a href={paper.url} target="_blank" rel="noreferrer">
                  {paper.title}
                </a>
                <div>
                  {paper.authors}
                  {paper.authors ? " · " : ""}
                  {paper.journal}
                  {paper.pubDate ? ` · ${paper.pubDate}` : ""}
                </div>
                <div className="mono">PMID {paper.pmid}</div>
              </li>
            ))}
          </ul>
        </CardContent>
      </Card>
    </>
  );
}
