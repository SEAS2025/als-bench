import Link from "next/link";

const LINKS = [
  { href: "/", label: "Overview" },
  { href: "/study", label: "Study" },
  { href: "/genes", label: "Genes" },
  { href: "/trials", label: "Trials" },
  { href: "/literature", label: "Literature" },
  { href: "/datasets", label: "Datasets" },
  { href: "/lab", label: "Lab node" },
];

export function SiteHeader() {
  return (
    <header className="site-header">
      <div className="site-header-inner">
        <Link href="/" className="brand">
          <span className="brand-mark">ALS</span>
          <span className="brand-text">
            <strong>research desk</strong>
            <small>MONDO_0004976 · port 4317</small>
          </span>
        </Link>
        <nav className="site-nav" aria-label="Primary">
          {LINKS.map((link) => (
            <Link key={link.href} href={link.href} className="nav-link">
              {link.label}
            </Link>
          ))}
        </nav>
      </div>
    </header>
  );
}
