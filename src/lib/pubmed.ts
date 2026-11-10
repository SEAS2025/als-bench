import type { SnapshotPaper } from "@/lib/snapshot";

const PUBMED_QUERY =
  'amyotrophic lateral sclerosis[Title/Abstract] AND ("2024"[Date - Publication] : "3000"[Date - Publication])';

export type PubmedPull = {
  ok: boolean;
  query: string;
  items: SnapshotPaper[];
  error?: string;
};

async function esearch(): Promise<string[]> {
  const url = new URL("https://eutils.ncbi.nlm.nih.gov/entrez/eutils/esearch.fcgi");
  url.searchParams.set("db", "pubmed");
  url.searchParams.set("retmode", "json");
  url.searchParams.set("retmax", "12");
  url.searchParams.set("sort", "pub_date");
  url.searchParams.set("term", PUBMED_QUERY);

  const res = await fetch(url, { cache: "no-store" });
  if (!res.ok) throw new Error(`PubMed esearch HTTP ${res.status}`);
  const json = (await res.json()) as {
    esearchresult?: { idlist?: string[] };
  };
  return json.esearchresult?.idlist ?? [];
}

async function esummary(ids: string[]): Promise<SnapshotPaper[]> {
  if (!ids.length) return [];
  const url = new URL("https://eutils.ncbi.nlm.nih.gov/entrez/eutils/esummary.fcgi");
  url.searchParams.set("db", "pubmed");
  url.searchParams.set("retmode", "json");
  url.searchParams.set("id", ids.join(","));

  const res = await fetch(url, { cache: "no-store" });
  if (!res.ok) throw new Error(`PubMed esummary HTTP ${res.status}`);
  const json = (await res.json()) as {
    result?: Record<string, unknown> & { uids?: string[] };
  };
  const result = json.result ?? {};
  const uids = result.uids ?? ids;

  return uids.map((pmid) => {
    const row = (result[pmid] ?? {}) as {
      title?: string;
      fulljournalname?: string;
      source?: string;
      pubdate?: string;
      authors?: Array<{ name?: string }>;
    };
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
      authors: authors ? `${authors}${row.authors && row.authors.length > 3 ? " et al." : ""}` : "",
      url: `https://pubmed.ncbi.nlm.nih.gov/${pmid}/`,
    };
  });
}

export async function fetchRecentAlsPapers(): Promise<PubmedPull> {
  const ids = await esearch();
  const items = await esummary(ids);
  return { ok: true, query: PUBMED_QUERY, items };
}
