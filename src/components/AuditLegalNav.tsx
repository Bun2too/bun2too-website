import Link from "next/link";
import { audit, auditLegalLinks } from "@/lib/audit";

export default function AuditLegalNav() {
  return (
    <nav className="legal-nav" aria-label="Website content audit policies">
      <Link href="/audit">{audit.name}</Link>
      {auditLegalLinks.map((item) => (
        <Link key={item.href} href={item.href}>
          {item.label}
        </Link>
      ))}
      <a href={`mailto:${audit.supportEmail}`}>{audit.supportEmail}</a>
    </nav>
  );
}
