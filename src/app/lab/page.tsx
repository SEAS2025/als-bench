import { StatusBanner } from "@/components/status-banner";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { AIMAINFRAME } from "@/data/aimainframe";
import { HARDWARE_PLAN } from "@/data/hardware";
import { probeHardware } from "@/lib/hardware-probe";

export const dynamic = "force-dynamic";
export const runtime = "nodejs";

export default async function LabPage() {
  const live = await Promise.resolve(probeHardware());

  return (
    <>
      <section className="hero">
        <p className="kicker">Lab node</p>
        <h1>{AIMAINFRAME.hostname}</h1>
        <p>
          {AIMAINFRAME.platform}. Desk binds {AIMAINFRAME.bind}:
          {AIMAINFRAME.port}. Live probe sees{" "}
          <span className="mono">{live.hostname}</span> with {live.threads}{" "}
          threads and ~{live.memoryGb} GB RAM.
        </p>
        <StatusBanner />
      </section>

      <div className="grid two" style={{ marginBottom: "1rem" }}>
        {AIMAINFRAME.roles.map((role) => (
          <Card key={role.title}>
            <CardHeader>
              <CardTitle>{role.title}</CardTitle>
            </CardHeader>
            <CardContent>
              <p>{role.body}</p>
            </CardContent>
          </Card>
        ))}
      </div>

      <div className="grid two" style={{ marginBottom: "1rem" }}>
        <Card>
          <CardHeader>
            <CardTitle>Live utilization plan</CardTitle>
            <CardDescription>
              Derived from this process host, not CIMC inventory.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <p>
              {live.workerCpus} worker cores / {live.threads} threads. Desk keeps{" "}
              {live.deskCpus} cores.
            </p>
            <p>
              {live.memoryGb} GB RAM. Worker budget {live.workerMemoryGb} GB, desk{" "}
              {live.deskMemoryGb} GB.
            </p>
            <p>{HARDWARE_PLAN.gpuPlan}</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Storage & network</CardTitle>
          </CardHeader>
          <CardContent>
            <ul className="list-plain">
              {AIMAINFRAME.storage.map((s) => (
                <li key={s.name}>
                  <strong style={{ color: "var(--text)" }}>{s.name}</strong> ·{" "}
                  <span className="mono">{s.mount}</span>
                  <div>{s.note}</div>
                </li>
              ))}
            </ul>
            <ul className="list-plain" style={{ marginTop: "0.75rem" }}>
              {AIMAINFRAME.network.map((n) => (
                <li key={n}>{n}</li>
              ))}
            </ul>
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Worker launcher</CardTitle>
        </CardHeader>
        <CardContent>
          <pre className="pre-block">{`./scripts/als-job.sh Rscript analysis.R`}</pre>
          <p>
            Exports <code className="mono">OMP_NUM_THREADS</code> and{" "}
            <code className="mono">R_MAX_VSIZE</code> so R/Python jobs fill the
            worker slice.
          </p>
        </CardContent>
      </Card>
    </>
  );
}
