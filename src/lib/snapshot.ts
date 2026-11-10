import fs from "node:fs/promises";
import path from "node:path";

export const DISCLAIMER =
  "Computational research only. Not medical advice, a diagnosis, or a treatment recommendation.";

export const ALS_DISEASE_ID = "MONDO_0004976";

export const FOCUS_GENES = [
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
] as const;

export type FocusGene = (typeof FOCUS_GENES)[number];

export type SnapshotTarget = {
  symbol: string;
  score: number;
};

export type SnapshotTrial = {
  nctId: string;
  title: string;
  status: string;
  phases: string[];
  startDate: string;
  sponsor: string;
  summary: string;
  url: string;
};

export type SnapshotPaper = {
  pmid: string;
  title: string;
  journal: string;
  pubDate: string;
  authors: string;
  url: string;
};

export type StudySnapshotFile = {
  schemaVersion: number;
  title: string;
  generatedAt: string;
  hostname: string;
  disclaimer: string;
  sources: {
    openTargets: { ok: boolean; error?: string };
    trials: { ok: boolean; error?: string };
    pubmed: { ok: boolean; error?: string; query?: string };
  };
  openTargets: {
    diseaseId: string;
    topTargets: SnapshotTarget[];
    curatedScores: Record<string, number>;
  };
  trials: SnapshotTrial[];
  papers: {
    query: string;
    items: SnapshotPaper[];
  };
};

export type StudySnapshot = StudySnapshotFile & {
  origin: "live" | "sample" | "missing";
  path: string;
};

export function getSnapshotPath(): string {
  return (
    process.env.STUDY_SNAPSHOT_PATH?.trim() ||
    path.join(process.cwd(), "data", "study-snapshot.json")
  );
}

export function getSampleSnapshotPath(): string {
  return path.join(process.cwd(), "data", "study-snapshot.sample.json");
}

async function readJsonFile(filePath: string): Promise<StudySnapshotFile | null> {
  try {
    const raw = await fs.readFile(filePath, "utf8");
    return JSON.parse(raw) as StudySnapshotFile;
  } catch {
    return null;
  }
}

export async function snapshotExists(filePath = getSnapshotPath()): Promise<boolean> {
  try {
    await fs.access(filePath);
    return true;
  } catch {
    return false;
  }
}

export async function loadStudySnapshot(): Promise<StudySnapshot> {
  const livePath = getSnapshotPath();
  const live = await readJsonFile(livePath);
  if (live) {
    return { ...live, origin: "live", path: livePath };
  }

  const samplePath = getSampleSnapshotPath();
  const sample = await readJsonFile(samplePath);
  if (sample) {
    return { ...sample, origin: "sample", path: samplePath };
  }

  return {
    schemaVersion: 1,
    title: "ALS first study snapshot",
    generatedAt: new Date(0).toISOString(),
    hostname: "unknown",
    disclaimer: DISCLAIMER,
    sources: {
      openTargets: { ok: false, error: "missing" },
      trials: { ok: false, error: "missing" },
      pubmed: { ok: false, error: "missing" },
    },
    openTargets: {
      diseaseId: ALS_DISEASE_ID,
      topTargets: [],
      curatedScores: {},
    },
    trials: [],
    papers: { query: "", items: [] },
    origin: "missing",
    path: livePath,
  };
}

export async function writeStudySnapshot(
  snapshot: StudySnapshotFile,
  filePath = getSnapshotPath(),
): Promise<string> {
  await fs.mkdir(path.dirname(filePath), { recursive: true });
  const { origin: _origin, ...file } = snapshot as StudySnapshot;
  const body = `${JSON.stringify(file, null, 2)}\n`;
  await fs.writeFile(filePath, body);
  return filePath;
}
