import { DISCLAIMER } from "@/lib/snapshot";

export function StatusBanner({ note }: { note?: string }) {
  return (
    <aside className="status-banner" role="note">
      <strong>Research use only</strong>
      <span>{note || DISCLAIMER}</span>
    </aside>
  );
}
