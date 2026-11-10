import { StatusBanner } from "@/components/status-banner";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { DATASETS } from "@/data/datasets";

export default function DatasetsPage() {
  return (
    <>
      <section className="hero">
        <p className="kicker">Data portals</p>
        <h1>Datasets</h1>
        <p>
          Open association sources plus application-gated ALS multi-omics and
          clinical trial archives.
        </p>
        <StatusBanner />
      </section>

      <div className="grid two">
        {DATASETS.map((ds) => (
          <Card key={ds.href}>
            <CardHeader>
              <CardTitle>
                <a href={ds.href} target="_blank" rel="noreferrer">
                  {ds.name}
                </a>
              </CardTitle>
              <CardDescription>
                <span className={`pill ${ds.access === "open" ? "ok" : "warn"}`}>
                  {ds.access}
                </span>
              </CardDescription>
            </CardHeader>
            <CardContent>
              <p>{ds.body}</p>
            </CardContent>
          </Card>
        ))}
      </div>
    </>
  );
}
