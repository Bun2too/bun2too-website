import Link from "next/link";

export default function BuilderOfferEntry() {
  return (
    <aside className="builder-offer-entry" aria-label="Website builder preview">
      <p>
        Need a small-business website? Preview up to five pages free—no account
        or card. $199 one time.
      </p>
      <Link
        className="button button-lime"
        href="https://builder.bun2too.com/?src=site-home"
      >
        Start a free preview <span aria-hidden="true">→</span>
      </Link>
    </aside>
  );
}
