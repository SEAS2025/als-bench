import { ALS_DISEASE_ID, FOCUS_GENES, type SnapshotTarget } from "@/lib/snapshot";

const OT_URL = "https://api.platform.opentargets.org/api/v4/graphql";

const QUERY = `
query AlsAssociations($efoId: String!) {
  disease(efoId: $efoId) {
    id
    name
    associatedTargets(page: { index: 0, size: 50 }) {
      rows {
        score
        target {
          approvedSymbol
        }
      }
    }
  }
}
`;

export type OpenTargetsPull = {
  ok: boolean;
  topTargets: SnapshotTarget[];
  scores: Record<string, number>;
  error?: string;
};

export async function fetchOpenTargetsAssociations(): Promise<OpenTargetsPull> {
  const res = await fetch(OT_URL, {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify({
      query: QUERY,
      variables: { efoId: ALS_DISEASE_ID },
    }),
    cache: "no-store",
  });

  if (!res.ok) {
    throw new Error(`Open Targets HTTP ${res.status}`);
  }

  const json = (await res.json()) as {
    data?: {
      disease?: {
        associatedTargets?: {
          rows?: Array<{ score: number; target?: { approvedSymbol?: string } }>;
        };
      };
    };
    errors?: Array<{ message: string }>;
  };

  if (json.errors?.length) {
    throw new Error(json.errors.map((e) => e.message).join("; "));
  }

  const rows = json.data?.disease?.associatedTargets?.rows ?? [];
  const topTargets: SnapshotTarget[] = rows
    .map((row) => ({
      symbol: row.target?.approvedSymbol ?? "?",
      score: Number(row.score ?? 0),
    }))
    .filter((t) => t.symbol !== "?")
    .sort((a, b) => b.score - a.score)
    .slice(0, 25);

  const bySymbol = new Map(topTargets.map((t) => [t.symbol, t.score]));
  const scores: Record<string, number> = {};
  for (const gene of FOCUS_GENES) {
    const score = bySymbol.get(gene);
    if (score != null) scores[gene] = score;
  }

  return { ok: true, topTargets, scores };
}
