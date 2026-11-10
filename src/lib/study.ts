import { fetchOpenTargetsAssociations } from "@/lib/opentargets";
import { fetchRecentAlsPapers } from "@/lib/pubmed";
import { fetchAlsTrials } from "@/lib/trials";
import {
  DISCLAIMER,
  loadStudySnapshot,
  type StudySnapshot,
  type SnapshotPaper,
  type SnapshotTrial,
} from "@/lib/snapshot";

export type LiveStudyBundle = {
  origin: "live-api" | "snapshot" | "sample";
  disclaimer: string;
  openTargets: StudySnapshot["openTargets"];
  trials: SnapshotTrial[];
  papers: { query: string; items: SnapshotPaper[] };
  sources: StudySnapshot["sources"];
  snapshot: StudySnapshot;
};

export async function loadLiveOrSnapshotStudy(): Promise<LiveStudyBundle> {
  const snapshot = await loadStudySnapshot();
  const [ot, trials, papers] = await Promise.allSettled([
    fetchOpenTargetsAssociations(),
    fetchAlsTrials(),
    fetchRecentAlsPapers(),
  ]);

  const anyLive =
    ot.status === "fulfilled" ||
    trials.status === "fulfilled" ||
    papers.status === "fulfilled";

  return {
    origin: anyLive
      ? "live-api"
      : snapshot.origin === "live"
        ? "snapshot"
        : "sample",
    disclaimer: snapshot.disclaimer || DISCLAIMER,
    openTargets: {
      diseaseId: snapshot.openTargets.diseaseId,
      topTargets:
        ot.status === "fulfilled"
          ? ot.value.topTargets
          : snapshot.openTargets.topTargets,
      curatedScores:
        ot.status === "fulfilled"
          ? ot.value.scores
          : snapshot.openTargets.curatedScores,
    },
    trials:
      trials.status === "fulfilled" ? trials.value.trials : snapshot.trials,
    papers: {
      query:
        papers.status === "fulfilled"
          ? papers.value.query
          : snapshot.papers.query,
      items:
        papers.status === "fulfilled"
          ? papers.value.items
          : snapshot.papers.items,
    },
    sources: {
      openTargets: {
        ok: ot.status === "fulfilled" && ot.value.ok,
        error: ot.status === "rejected" ? String(ot.reason) : undefined,
      },
      trials: {
        ok: trials.status === "fulfilled" && trials.value.ok,
        error: trials.status === "rejected" ? String(trials.reason) : undefined,
      },
      pubmed: {
        ok: papers.status === "fulfilled" && papers.value.ok,
        query:
          papers.status === "fulfilled" ? papers.value.query : undefined,
        error:
          papers.status === "rejected" ? String(papers.reason) : undefined,
      },
    },
    snapshot,
  };
}
