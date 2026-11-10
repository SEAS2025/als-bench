import { StatusBanner } from "@/components/status-banner";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { joinPhases } from "@/lib/format";
import { loadLiveOrSnapshotStudy } from "@/lib/study";

export const dynamic = "force-dynamic";
export const runtime = "nodejs";

export default async function TrialsPage() {
  const bundle = await loadLiveOrSnapshotStudy();

  return (
    <>
      <section className="hero">
        <p className="kicker">ClinicalTrials.gov v2</p>
        <h1>ALS trials</h1>
        <p>
          Recruiting and active ALS studies. Source: {bundle.origin}
          {bundle.sources.trials.ok ? " (live)" : " (fallback)"}.
        </p>
        <StatusBanner />
      </section>

      <Card>
        <CardHeader>
          <CardTitle>{bundle.trials.length} studies</CardTitle>
          <CardDescription>
            Status filter includes recruiting, active not recruiting, and
            enrolling by invitation.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <ul className="list-plain">
            {bundle.trials.map((trial) => (
              <li key={trial.nctId}>
                <div style={{ display: "flex", gap: "0.5rem", flexWrap: "wrap" }}>
                  <a href={trial.url} target="_blank" rel="noreferrer" className="mono">
                    {trial.nctId}
                  </a>
                  <span className="pill">{trial.status}</span>
                  <span className="pill">{joinPhases(trial.phases)}</span>
                </div>
                <div style={{ color: "var(--text)", marginTop: "0.35rem" }}>
                  {trial.title}
                </div>
                <div>
                  {trial.sponsor}
                  {trial.startDate ? ` · started ${trial.startDate}` : ""}
                </div>
                <div>{trial.summary}</div>
              </li>
            ))}
          </ul>
        </CardContent>
      </Card>
    </>
  );
}
