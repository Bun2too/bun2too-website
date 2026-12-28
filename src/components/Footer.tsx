import Link from "next/link";
import BrandLogo from "./BrandLogo";
import { CookieSettingsButton } from "./CookieConsent";
import type { CmsSite } from "@/lib/cms-types";
export default function Footer({ content }: { content: CmsSite }) {
  return (
    <footer className="footer shell">
      <div className="footer-top">
        <div>
          <Link href="/" className="brand-home" aria-label="Bun2Too home">
            <BrandLogo />
          </Link>
          <p>{content.tagline}</p>
        </div>
        <div className="footer-links">
          {content.footerLinks.map((action) => (
            <Link
              key={action.id}
              href={action.href}
              {...(action.href.startsWith("https:")
                ? { target: "_blank", rel: "noopener noreferrer" }
                : {})}
            >
              {action.label}
            </Link>
          ))}
          {/* The website builder (six-millionaire D-052): Bun2too's self-serve product, live at its own subdomain. Not labelled "AI": it builds a template draft when AI drafting is off (Q-161). */}
          <Link
            href="https://builder.bun2too.com/?src=site-footer"
            target="_blank"
            rel="noopener noreferrer"
          >
            Website builder
          </Link>
        </div>
      </div>
      <div className="footer-bottom">
        <span>© {new Date().getFullYear()} Bun2Too</span>
        <span>{content.slogan}</span>
        {content.legalLinks.slice(0, 2).map((action) => (
          <Link key={action.id} href={action.href}>
            {action.label}
          </Link>
        ))}
        <CookieSettingsButton />
        {content.legalLinks.slice(2).map((action) => (
          <Link key={action.id} href={action.href}>
            {action.label}
          </Link>
        ))}
      </div>
    </footer>
  );
}
