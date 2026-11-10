import Link from "next/link";
import { StatusBanner } from "@/components/status-banner";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";

const DESKS = [
  {
    href: "/study",
    title: "First study snapshot",
    body: "One frozen pull of Open Targets, recruiting ALS trials, and recent PubMed. Refresh it on aimainframe.",
  },
  {
    href: "/genes",
    title: "Genes and mechanisms",
    body: "C9orf72, SOD1, TDP-43, FUS, autophagy genes, and why STMN2 cryptic splicing is a drug target.",
  },
  {
    href: "/trials",
    title: "Clinical trials",
    body: "Recruiting and active ALS studies from ClinicalTrials.gov API v2, with sample fallback.",
  },
  {
    href: "/literature",
    title: "Literature",
    body: "Recent PubMed hits for amyotrophic lateral sclerosis, sorted by publication date.",
  },
  {
    href: "/datasets",
    title: "Datasets & portals",
    body: "Answer ALS, Target ALS, PRO-ACT, AMP-ALS, and open association sources.",
  },
  {
    href: "/lab",
    title: "Lab node",
    body: "How the Cisco HX240c (aimainframe) should be sliced for desk vs worker jobs.",
  },
];

export default function HomePage() {
  return (
    <>
      <section className="hero">
        <p className="kicker">Amyotrophic lateral sclerosis</p>
        <h1>ALS research desk</h1>
        <p>
          A local workbench for genes and mechanisms, live clinical trials, PubMed
          search, public data portals, and a practical map of how a high-RAM Cisco
          lab node can help.
        </p>
        <StatusBanner />
      </section>

      <div className="grid two" style={{ marginBottom: "1rem" }}>
        {DESKS.map((desk) => (
          <Card key={desk.href}>
            <CardHeader>
              <CardTitle>
                <Link href={desk.href}>{desk.title}</Link>
              </CardTitle>
              <CardDescription>{desk.body}</CardDescription>
            </CardHeader>
          </Card>
        ))}
      </div>

      <div className="grid two">
        <Card>
          <CardHeader>
            <CardTitle>Stand this desk on aimainframe</CardTitle>
            <CardDescription>
              Production pack binds 0.0.0.0:4317. From a clone on the Cisco HX240c
              or the Latitude:
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-3 leading-7 text-muted-foreground">
            <pre className="pre-block">{`./deploy/install-aimainframe.sh`}</pre>
            <p>
              That builds the Next standalone image, starts compose, runs the
              first ALS study snapshot job (Open Targets + trials + PubMed), and
              curls <code className="mono">/api/health</code> and{" "}
              <code className="mono">/study</code>. systemd units live in{" "}
              <code className="mono">deploy/</code>.
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>A first month that uses the machine</CardTitle>
            <CardDescription>
              Live panels read Open Targets, ClinicalTrials.gov, and PubMed. If
              those APIs are unreachable, the page falls back to labeled sample
              records. The /study page can freeze those three sources into one
              snapshot job.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <p>
              Disease id <code className="mono">MONDO_0004976</code>. Focus genes:
              SOD1, C9orf72, TARDBP, FUS, UBQLN2, TBK1, SQSTM1, OPTN, KIF5A, ATXN2,
              NEK1, STMN2.
            </p>
          </CardContent>
        </Card>
      </div>
    </>
  );
}
