import { StatusBanner } from "@/components/status-banner";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { formatScore, joinPhases } from "@/lib/format";
import { loadStudySnapshot } from "@/lib/snapshot";

export const dynamic = "force-dynamic";
export const runtime = "nodejs";

export default async function StudyPage() {
  const snap = await loadStudySnapshot();

  return (
    <>
      <section className="hero">
        <p className="kicker">Frozen study pull</p>
        <h1>{snap.title}</h1>
        <p>
          One snapshot of Open Targets associations, ClinicalTrials.gov ALS
          studies, and recent PubMed papers. Generated{" "}
          <span className="mono">{snap.generatedAt}</span> on{" "}
          <span className="mono">{snap.hostname}</span> ({snap.origin}).
        </p>
        <StatusBanner note={snap.disclaimer} />
      </section>

      <div className="grid three" style={{ marginBottom: "1rem" }}>
        <Card>
          <CardHeader>
            <CardTitle>Open Targets</CardTitle>
            <CardDescription>{snap.openTargets.diseaseId}</CardDescription>
          </CardHeader>
          <CardContent>
            <span className={`pill ${snap.sources.openTargets.ok ? "ok" : "warn"}`}>
              {snap.sources.openTargets.ok ? "ok" : snap.sources.openTargets.error || "sample"}
            </span>
          </CardContent>
        </Card>
        <Card>
          <CardHeader>
            <CardTitle>Trials</CardTitle>
            <CardDescription>{snap.trials.length} studies</CardDescription>
          </CardHeader>
          <CardContent>
            <span className={`pill ${snap.sources.trials.ok ? "ok" : "warn"}`}>
              {snap.sources.trials.ok ? "ok" : snap.sources.trials.error || "sample"}
            </span>
          </CardContent>
        </Card>
        <Card>
          <CardHeader>
            <CardTitle>PubMed</CardTitle>
            <CardDescription>{snap.papers.items.length} papers</CardDescription>
          </CardHeader>
          <CardContent>
            <span className={`pill ${snap.sources.pubmed.ok ? "ok" : "warn"}`}>
              {snap.sources.pubmed.ok ? "ok" : snap.sources.pubmed.error || "sample"}
            </span>
          </CardContent>
        </Card>
      </div>

      <div className="grid" style={{ gap: "1rem" }}>
        <Card>
          <CardHeader>
            <CardTitle>Top / curated targets</CardTitle>
            <CardDescription>
              Focus symbols scored against MONDO_0004976
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="table-wrap">
              <table className="data">
                <thead>
                  <tr>
                    <th>Symbol</th>
                    <th>Score</th>
                    <th>Curated</th>
                  </tr>
                </thead>
                <tbody>
                  {snap.openTargets.topTargets.map((t) => (
                    <tr key={t.symbol}>
                      <td className="mono">{t.symbol}</td>
                      <td>{formatScore(t.score)}</td>
                      <td>
                        {formatScore(snap.openTargets.curatedScores[t.symbol])}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Trials in snapshot</CardTitle>
          </CardHeader>
          <CardContent>
            <ul className="list-plain">
              {snap.trials.map((trial) => (
                <li key={trial.nctId}>
                  <a href={trial.url} target="_blank" rel="noreferrer">
                    {trial.nctId}
                  </a>{" "}
                  · <span className="pill">{trial.status}</span> ·{" "}
                  {joinPhases(trial.phases)}
                  <div style={{ color: "var(--text)", marginTop: "0.25rem" }}>
                    {trial.title}
                  </div>
                  <div>{trial.summary}</div>
                </li>
              ))}
            </ul>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Papers in snapshot</CardTitle>
            <CardDescription className="mono">{snap.papers.query}</CardDescription>
          </CardHeader>
          <CardContent>
            <ul className="list-plain">
              {snap.papers.items.map((paper) => (
                <li key={paper.pmid}>
                  <a href={paper.url} target="_blank" rel="noreferrer">
                    {paper.title}
                  </a>
                  <div>
                    {paper.authors} · {paper.journal} · {paper.pubDate}
                  </div>
                </li>
              ))}
            </ul>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Refresh the snapshot</CardTitle>
          </CardHeader>
          <CardContent>
            <pre className="pre-block">{`npm run snapshot
# or
docker compose --profile tools run --rm snapshot`}</pre>
          </CardContent>
        </Card>
      </div>
    </>
  );
}
