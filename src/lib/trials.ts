import type { SnapshotTrial } from "@/lib/snapshot";

const CT_URL =
  "https://clinicaltrials.gov/api/v2/studies?query.cond=amyotrophic%20lateral%20sclerosis&filter.overallStatus=RECRUITING,ACTIVE_NOT_RECRUITING,ENROLLING_BY_INVITATION&pageSize=25&countTotal=true&sort=LastUpdatePostDate:desc";

export type TrialsPull = {
  ok: boolean;
  trials: SnapshotTrial[];
  error?: string;
};

type CtStudy = {
  protocolSection?: {
    identificationModule?: {
      nctId?: string;
      briefTitle?: string;
      officialTitle?: string;
    };
    statusModule?: {
      overallStatus?: string;
      startDateStruct?: { date?: string };
    };
    designModule?: {
      phases?: string[];
    };
    descriptionModule?: {
      briefSummary?: string;
    };
    sponsorCollaboratorsModule?: {
      leadSponsor?: { name?: string };
    };
  };
};

export async function fetchAlsTrials(): Promise<TrialsPull> {
  const res = await fetch(CT_URL, {
    headers: { accept: "application/json" },
    cache: "no-store",
  });
  if (!res.ok) {
    throw new Error(`ClinicalTrials.gov HTTP ${res.status}`);
  }

  const json = (await res.json()) as { studies?: CtStudy[] };
  const trials: SnapshotTrial[] = (json.studies ?? []).map((study) => {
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
      summary: (desc?.briefSummary ?? "").replace(/\s+/g, " ").trim().slice(0, 280),
      url: `https://clinicaltrials.gov/study/${nctId}`,
    };
  });

  return { ok: true, trials };
}
