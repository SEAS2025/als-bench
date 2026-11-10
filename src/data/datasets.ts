export type DatasetLink = {
  name: string;
  href: string;
  access: "open" | "application";
  body: string;
};

export const DATASETS: DatasetLink[] = [
  {
    name: "ALS Knowledge Portal (AMP-ALS)",
    href: "https://ampals.synapse.org/",
    access: "application",
    body: "Federated genetics and multi-omics for ALS; Synapse-backed access control.",
  },
  {
    name: "Answer ALS data portal",
    href: "https://dataportal.answerals.org/home",
    access: "application",
    body: "iPSC, multi-omics, and clinical deep phenotyping from Answer ALS.",
  },
  {
    name: "Target ALS data portal",
    href: "https://dataportal.targetals.org/",
    access: "application",
    body: "Post-mortem and biofluid resources aimed at target discovery.",
  },
  {
    name: "PRO-ACT",
    href: "https://ncri1.partners.org/ProACT/Data/Index/",
    access: "application",
    body: "Pooled clinical trial placebo/arm data for ALSFRS-R and survival modeling.",
  },
  {
    name: "Open Targets — ALS (MONDO_0004976)",
    href: "https://platform.opentargets.org/disease/MONDO_0004976",
    access: "open",
    body: "Public target–disease association scores used by the /study snapshot.",
  },
  {
    name: "ClinicalTrials.gov ALS query",
    href: "https://clinicaltrials.gov/search?cond=Amyotrophic%20Lateral%20Sclerosis",
    access: "open",
    body: "Live interventional and observational ALS study registry.",
  },
  {
    name: "PubMed ALS literature",
    href: "https://pubmed.ncbi.nlm.nih.gov/?term=amyotrophic+lateral+sclerosis",
    access: "open",
    body: "Primary literature feed mirrored on the Literature desk page.",
  },
  {
    name: "amp-als/data-model",
    href: "https://github.com/amp-als/data-model",
    access: "open",
    body: "Open schema work for AMP-ALS data harmonization.",
  },
];
