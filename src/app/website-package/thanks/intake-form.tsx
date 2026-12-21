"use client";

import { useCallback, useRef, useState } from "react";
import SupportCaptcha from "@/components/support/SupportCaptcha";
import { clearWebsitePackageSource, readWebsitePackageSource } from "@/lib/website-package-attribution";

export default function IntakeForm({ sessionId }: { sessionId: string }) {
  const requestId = useRef<string | null>(null);
  const [captchaToken, setCaptchaToken] = useState("");
  const [resetKey, setResetKey] = useState(0);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [reference, setReference] = useState("");
  const [status, setStatus] = useState("");
  const captcha = useCallback((token: string) => setCaptchaToken(token), []);
  const needsCaptcha = Boolean(process.env.NEXT_PUBLIC_TURNSTILE_SITE_KEY);

  async function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (busy) return;
    if (!sessionId) {
      setError(
        "We could not find an order reference. Return to the checkout confirmation and try again.",
      );
      return;
    }
    if (needsCaptcha && !captchaToken) {
      setError("Complete the security check before sending your brief.");
      return;
    }
    const formElement = event.currentTarget;
    const form = new FormData(formElement);
    requestId.current ||= crypto.randomUUID();
    setBusy(true);
    setError("");
    setStatus("");
    try {
      const response = await fetch("/api/website-package/intake", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          sessionId,
          requestId: requestId.current,
          contactName: form.get("contactName"),
          businessName: form.get("businessName"),
          email: form.get("email"),
          website: form.get("website"),
          brief: form.get("brief"),
          consent: form.get("consent") === "on",
          companyWebsite: form.get("companyWebsite"),
          captchaToken,
          source: readWebsitePackageSource(window.sessionStorage),
          howDidYouHear: form.get("howDidYouHear") || undefined,
        }),
        signal: AbortSignal.timeout(25000),
      });
      const data = await response.json();
      if (!response.ok || typeof data.reference !== "string")
        throw new Error(
          data.error || "We could not save your brief. Please try again.",
        );
      setReference(data.reference);
      clearWebsitePackageSource(window.sessionStorage);
      const mailConfirmed =
        data.notification === "accepted" && data.acknowledgment === "accepted";
      setStatus(
        mailConfirmed
          ? "Your brief is stored. The order desk will check the reference with Stripe before work starts."
          : "Your brief is stored, but the email notice is unconfirmed. The order desk will check the reference with Stripe before work starts.",
      );
      formElement.reset();
    } catch (caught) {
      setError(
        caught instanceof Error
          ? caught.message
          : "Your brief could not be saved.",
      );
    } finally {
      setBusy(false);
      setCaptchaToken("");
      setResetKey((value) => value + 1);
    }
  }

  if (reference)
    return (
      <p role="status" className="package-success">
        {status} Intake reference: <strong>{reference}</strong>
      </p>
    );

  return (
    <form className="package-intake" onSubmit={submit}>
      <p className="package-order-reference">
        <strong>Order reference:</strong>{" "}
        <code>{sessionId || "Not found"}</code>
      </p>
      <label>
        Contact name
        <input
          name="contactName"
          autoComplete="name"
          maxLength={100}
          required
        />
      </label>
      <label>
        Business name
        <input
          name="businessName"
          autoComplete="organization"
          maxLength={120}
          required
        />
      </label>
      <label>
        Email
        <input
          name="email"
          type="email"
          autoComplete="email"
          maxLength={254}
          required
        />
      </label>
      <label>
        Current website, if any
        <input
          name="website"
          type="url"
          maxLength={255}
          placeholder="https://example.com"
        />
      </label>
      <label>
        How did you hear about us? (optional)
        <select name="howDidYouHear" defaultValue="">
          <option value="">Choose an answer</option>
          <option value="facebook">Facebook</option>
          <option value="search">Search</option>
          <option value="someone_told_me">Someone told me</option>
          <option value="other">Other</option>
          <option value="prefer_not_to_say">Prefer not to say</option>
        </select>
      </label>
      <label>
        What should the site say and do?
        <textarea
          name="brief"
          rows={10}
          minLength={30}
          maxLength={12000}
          required
        />
      </label>
      <label className="package-consent">
        <input name="consent" type="checkbox" required />I agree that Bun2too
        can use this information to prepare and deliver my website package, and
        contact me about this order.
      </label>
      <p className="package-small">
        The brief is stored privately for up to 90 days and is not used for
        marketing. See the <a href="/privacy">privacy notice</a> and the{" "}
        <a href="/website-package/terms">package terms and refund policy</a>.
      </p>
      <label className="package-honeypot" aria-hidden="true">
        Leave this field empty
        <input name="companyWebsite" tabIndex={-1} autoComplete="off" />
      </label>
      <SupportCaptcha
        action="website-package-intake"
        onToken={captcha}
        resetKey={resetKey}
      />
      {error && (
        <p role="alert" className="package-error">
          {error}
        </p>
      )}
      <button
        className="package-buy"
        type="submit"
        disabled={busy || (needsCaptcha && !captchaToken)}
      >
        {busy ? "Saving your brief…" : "Send written brief"}
      </button>
      <p className="package-small">
        This form stores the brief for the order desk. Submitting it does not
        confirm payment or start work.
      </p>
    </form>
  );
}
