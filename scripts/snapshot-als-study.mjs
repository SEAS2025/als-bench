#!/usr/bin/env node
/**
 * Fetch Open Targets ALS associations, ClinicalTrials.gov v2 ALS trials,
 * and recent PubMed ALS papers. Write STUDY_SNAPSHOT_PATH or
 * data/study-snapshot.json. Falls back to data/study-snapshot.sample.json
 * fields when a source fails.
 */
import fs from "node:fs/promises";
import os from "node:os";
import path from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, "..");
const DISEASE_ID = "MONDO_0004976";
const FOCUS = [
  "SOD1",
  "C9orf72",
  "TARDBP",
  "FUS",
  "UBQLN2",
  "TBK1",
  "SQSTM1",
  "OPTN",
  "KIF5A",
  "ATXN2",
  "NEK1",
  "STMN2",
];
const DISCLAIMER =
  "Computational research snapshot for amyotrophic lateral sclerosis. Not medical advice, a diagnosis, or a treatment recommendation.";
const PUBMED_QUERY =
  'amyotrophic lateral sclerosis[Title/Abstract] AND ("2024"[Date - Publication] : "3000"[Date - Publication])';

function snapshotPath() {
  return (
    process.env.STUDY_SNAPSHOT_PATH?.trim() ||
    path.join(ROOT, "data", "study-snapshot.json")
  );
}

function nodeName() {
  return process.env.ALS_NODE_NAME?.trim() || os.hostname();
}

function probeHardware() {
  const list = os.cpus();
  const threads = list.length || 1;
  const physicalGuess = Math.max(1, Math.ceil(threads / 2));
  const deskCpus = Math.min(4, Math.max(1, threads - 1));
  const workerCpus = Math.max(1, physicalGuess - Math.min(1, deskCpus));
  const memoryBytes = os.totalmem();
  const memoryGb = Math.round(memoryBytes / 1024 ** 3);
  const host = nodeName();
  return {
    hostname: host,
    expectedHostname: "aimainframe",
    isAimainframe: host.toLowerCase().includes("aimainframe"),
    cpuCount: physicalGuess,
    cpuModel: list[0]?.model ?? "unknown",
    threads,
    memoryBytes,
    memoryFreeBytes: os.freemem(),
    memoryGb,
    deskCpus,
    workerCpus,
    deskMemoryGb: Math.min(16, Math.max(2, memoryGb - 2)),
    workerMemoryGb: Math.max(2, memoryGb - 112),
    gpu: { present: false, name: null, memoryMb: null },
    bind: process.env.HOSTNAME || "0.0.0.0",
    port: Number(process.env.PORT || 4317),
  };
}

async function loadSample() {
  const samplePath = path.join(ROOT, "data", "study-snapshot.sample.json");
  try {
    return JSON.parse(await fs.readFile(samplePath, "utf8"));
  } catch {
    return null;
  }
}

function rejectMessage(result) {
  if (result.status !== "rejected") return undefined;
  const reason = result.reason;
  return reason instanceof Error ? reason.message : String(reason);
}

async function openTargets() {
  const query = `
    query AlsAssociations($efoId: String!) {
      disease(efoId: $efoId) {
        associatedTargets(page: { index: 0, size: 50 }) {
          rows {
            score
            target { approvedSymbol }
          }
        }
      }
    }
  `;
  const res = await fetch("https://api.platform.opentargets.org/api/v4/graphql", {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify({ query, variables: { efoId: DISEASE_ID } }),
  });
  if (!res.ok) throw new Error(`Open Targets HTTP ${res.status}`);
  const json = await res.json();
  if (json.errors?.length) {
    throw new Error(json.errors.map((e) => e.message).join("; "));
  }
  const rows = json.data?.disease?.associatedTargets?.rows ?? [];
  const topTargets = rows
    .map((row) => ({
      symbol: row.target?.approvedSymbol ?? "?",
      score: Number(row.score ?? 0),
    }))
    .filter((t) => t.symbol !== "?")
    .sort((a, b) => b.score - a.score)
    .slice(0, 25);
  const bySymbol = new Map(topTargets.map((t) => [t.symbol, t.score]));
  const scores = {};
  for (const gene of FOCUS) {
    if (bySymbol.has(gene)) scores[gene] = bySymbol.get(gene);
  }
  return { ok: true, topTargets, scores };
}

async function trials() {
  const url =
    "https://clinicaltrials.gov/api/v2/studies?query.cond=amyotrophic%20lateral%20sclerosis&filter.overallStatus=RECRUITING,ACTIVE_NOT_RECRUITING,ENROLLING_BY_INVITATION&pageSize=25&countTotal=true&sort=LastUpdatePostDate:desc";
  const res = await fetch(url, { headers: { accept: "application/json" } });
  if (!res.ok) throw new Error(`ClinicalTrials.gov HTTP ${res.status}`);
  const json = await res.json();
  const items = (json.studies ?? []).map((study) => {
    const id = study.protocolSection?.identificationModule;
    const status = study.protocolSection?.statusModule;
    const design = study.protocolSection?.designModule;
    const desc = study.protocolSection?.descriptionModule;
    const sponsor = study.protocolSection?.sponsorCollaboratorsModule;
    const nctId = id?.nctId ?? "unknown";
    return {
      nctId,
      title: id?.briefTitle || id?.officialTitle || nctId,
      status: status?.overallStatus ?? "UNKNOWN",
      phases: design?.phases ?? [],
      startDate: status?.startDateStruct?.date ?? "",
      sponsor: sponsor?.leadSponsor?.name ?? "",
      summary: String(desc?.briefSummary ?? "")
        .replace(/\s+/g, " ")
        .trim()
        .slice(0, 280),
      url: `https://clinicaltrials.gov/study/${nctId}`,
    };
  });
  return { ok: true, trials: items };
}

async function pubmed() {
  const search = new URL("https://eutils.ncbi.nlm.nih.gov/entrez/eutils/esearch.fcgi");
  search.searchParams.set("db", "pubmed");
  search.searchParams.set("retmode", "json");
  search.searchParams.set("retmax", "12");
  search.searchParams.set("sort", "pub_date");
  search.searchParams.set("term", PUBMED_QUERY);
  const sRes = await fetch(search);
  if (!sRes.ok) throw new Error(`PubMed esearch HTTP ${sRes.status}`);
  const sJson = await sRes.json();
  const ids = sJson.esearchresult?.idlist ?? [];
  if (!ids.length) return { ok: true, query: PUBMED_QUERY, items: [] };

  const summary = new URL("https://eutils.ncbi.nlm.nih.gov/entrez/eutils/esummary.fcgi");
  summary.searchParams.set("db", "pubmed");
  summary.searchParams.set("retmode", "json");
  summary.searchParams.set("id", ids.join(","));
  const eRes = await fetch(summary);
  if (!eRes.ok) throw new Error(`PubMed esummary HTTP ${eRes.status}`);
  const eJson = await eRes.json();
  const result = eJson.result ?? {};
  const uids = result.uids ?? ids;
  const items = uids.map((pmid) => {
    const row = result[pmid] ?? {};
    const authors = (row.authors ?? [])
      .slice(0, 3)
      .map((a) => a.name)
      .filter(Boolean)
      .join(", ");
    return {
      pmid,
      title: row.title ?? `PMID ${pmid}`,
      journal: row.fulljournalname || row.source || "",
      pubDate: row.pubdate ?? "",
      authors: authors
        ? `${authors}${row.authors && row.authors.length > 3 ? " et al." : ""}`
        : "",
      url: `https://pubmed.ncbi.nlm.nih.gov/${pmid}/`,
    };
  });
  return { ok: true, query: PUBMED_QUERY, items };
}

async function main() {
  const hardware = probeHardware();
  const sample = await loadSample();
  const [ot, trialPull, papers] = await Promise.allSettled([
    openTargets(),
    trials(),
    pubmed(),
  ]);

  const snapshot = {
    schemaVersion: 1,
    title: "ALS first study snapshot",
    generatedAt: new Date().toISOString(),
    hostname: hardware.hostname,
    disclaimer: DISCLAIMER,
    sources: {
      openTargets: {
        ok: ot.status === "fulfilled" && ot.value.ok,
        error: rejectMessage(ot),
      },
      trials: {
        ok: trialPull.status === "fulfilled" && trialPull.value.ok,
        error: rejectMessage(trialPull),
      },
      pubmed: {
        ok: papers.status === "fulfilled" && papers.value.ok,
        query: papers.status === "fulfilled" ? papers.value.query : undefined,
        error: rejectMessage(papers),
      },
    },
    openTargets: {
      diseaseId: DISEASE_ID,
      topTargets:
        ot.status === "fulfilled"
          ? ot.value.topTargets
          : sample?.openTargets?.topTargets ?? [],
      curatedScores:
        ot.status === "fulfilled"
          ? ot.value.scores
          : sample?.openTargets?.curatedScores ?? {},
    },
    trials:
      trialPull.status === "fulfilled"
        ? trialPull.value.trials
        : sample?.trials ?? [],
    papers: {
      query:
        papers.status === "fulfilled"
          ? papers.value.query
          : sample?.papers?.query ?? "",
      items:
        papers.status === "fulfilled"
          ? papers.value.items
          : sample?.papers?.items ?? [],
    },
    hardware,
    utilization: {
      cpuPlan: `${hardware.workerCpus} worker cores / ${hardware.threads} threads. Desk keeps ${hardware.deskCpus} cores.`,
      ramPlan: `${hardware.memoryGb} GB RAM. Worker budget ${hardware.workerMemoryGb} GB, desk ${hardware.deskMemoryGb} GB.`,
      gpuPlan:
        "No CUDA GPU visible inside this job. Seat the NVIDIA card in riser 2 slot 5 on aimainframe.",
    },
  };

  const out = snapshotPath();
  await fs.mkdir(path.dirname(out), { recursive: true });
  await fs.writeFile(out, `${JSON.stringify(snapshot, null, 2)}\n`);
  console.log(
    JSON.stringify(
      {
        wrote: out,
        sources: snapshot.sources,
        targets: snapshot.openTargets.topTargets.length,
        trials: snapshot.trials.length,
        papers: snapshot.papers.items.length,
      },
      null,
      2,
    ),
  );
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
