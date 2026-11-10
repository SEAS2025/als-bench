import { DISCLAIMER } from "@/lib/snapshot";

export function SiteFooter() {
  return (
    <footer className="site-footer">
      <p className="disclaimer">{DISCLAIMER}</p>
      <p className="footer-meta">
        ALS research desk · Open Targets · ClinicalTrials.gov · PubMed · aimainframe lab pack
      </p>
    </footer>
  );
}
