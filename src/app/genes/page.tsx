import { StatusBanner } from "@/components/status-banner";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { GENE_CARDS } from "@/data/genes";
import { formatScore } from "@/lib/format";
import { loadStudySnapshot } from "@/lib/snapshot";

export const dynamic = "force-dynamic";
export const runtime = "nodejs";

export default async function GenesPage() {
  const snap = await loadStudySnapshot();

  return (
    <>
      <section className="hero">
        <p className="kicker">Genetics desk</p>
        <h1>Genes and mechanisms</h1>
        <p>
          Twelve ALS-relevant loci to keep on the pinboard. Scores below come
          from the current study snapshot when available.
        </p>
        <StatusBanner />
      </section>

      <div className="grid two">
        {GENE_CARDS.map((gene) => (
          <Card key={gene.symbol}>
            <CardHeader>
              <CardTitle>
                <span className="mono">{gene.symbol}</span>{" "}
                <span className="pill">
                  OT {formatScore(snap.openTargets.curatedScores[gene.symbol])}
                </span>
              </CardTitle>
              <CardDescription>{gene.name}</CardDescription>
            </CardHeader>
            <CardContent>
              <p>{gene.mechanism}</p>
              <p>{gene.note}</p>
            </CardContent>
          </Card>
        ))}
      </div>
    </>
  );
}
