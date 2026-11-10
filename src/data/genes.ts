import { FOCUS_GENES, type FocusGene } from "@/lib/snapshot";

export type GeneCard = {
  symbol: FocusGene;
  name: string;
  mechanism: string;
  note: string;
};

export const GENE_CARDS: GeneCard[] = [
  {
    symbol: "SOD1",
    name: "Superoxide dismutase 1",
    mechanism: "Toxic gain-of-function misfolded protein; ASO tofersen (Qalsody) is approved for SOD1-ALS.",
    note: "Highest classic Mendelian ALS gene in many cohorts; ATLAS tests presymptomatic delay.",
  },
  {
    symbol: "C9orf72",
    name: "Chromosome 9 open reading frame 72",
    mechanism: "GGGGCC hexanucleotide repeat expansion → DPR toxicity, RNA foci, haploinsufficiency.",
    note: "Most common genetic ALS/FTD cause in European ancestry; ASO programs have been mixed.",
  },
  {
    symbol: "TARDBP",
    name: "TAR DNA-binding protein 43 (TDP-43)",
    mechanism: "Nuclear depletion and cytoplasmic aggregation of TDP-43 in ~97% of ALS cases.",
    note: "Pathology hub even when the gene itself is not mutated.",
  },
  {
    symbol: "FUS",
    name: "Fused in sarcoma",
    mechanism: "RNA-binding protein mislocalization; juvenile and aggressive familial forms.",
    note: "Often TDP-43-negative pathology; distinct from sporadic ALS.",
  },
  {
    symbol: "UBQLN2",
    name: "Ubiquilin 2",
    mechanism: "Proteostasis / UPS shuttle defects; X-linked ALS/FTD.",
    note: "Links protein clearance failure to motor neuron death.",
  },
  {
    symbol: "TBK1",
    name: "TANK-binding kinase 1",
    mechanism: "Autophagy and inflammation signaling; haploinsufficiency risk.",
    note: "Often co-occurs with OPTN/SQSTM1 pathway themes.",
  },
  {
    symbol: "SQSTM1",
    name: "Sequestosome 1 / p62",
    mechanism: "Autophagy cargo receptor; inclusions common in ALS/FTD.",
    note: "Shared genetic risk with Paget disease of bone in some alleles.",
  },
  {
    symbol: "OPTN",
    name: "Optineurin",
    mechanism: "Autophagy / NF-κB regulation; loss-of-function ALS alleles.",
    note: "Also linked to primary open-angle glaucoma in other variants.",
  },
  {
    symbol: "KIF5A",
    name: "Kinesin family member 5A",
    mechanism: "Axonal transport motor; C-terminal variants enrich in ALS.",
    note: "Points to cytoskeletal trafficking as a therapeutic axis.",
  },
  {
    symbol: "ATXN2",
    name: "Ataxin-2",
    mechanism: "Intermediate polyQ expansions increase ALS risk; modifies TDP-43 toxicity.",
    note: "ASO lowering of ATXN2 is an active therapeutic idea.",
  },
  {
    symbol: "NEK1",
    name: "NIMA-related kinase 1",
    mechanism: "DNA damage response and cytoskeletal regulation; risk variants in sporadic ALS.",
    note: "Moderate effect size; useful for polygenic risk framing.",
  },
  {
    symbol: "STMN2",
    name: "Stathmin-2",
    mechanism: "TDP-43 loss → cryptic exon / nonsense-mediated decay of STMN2 mRNA.",
    note: "Drug target via restoring STMN2 even without changing TDP-43 genetics.",
  },
];

export function focusGeneSet(): Set<string> {
  return new Set(FOCUS_GENES);
}
