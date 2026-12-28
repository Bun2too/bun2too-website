import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";

// six-millionaire D-052 (2026-12-26): the owner asked for the website builder's link on bun2too.com. The footer
// link is in code, as the withdrawn audit's was (navigation comes from Contentful).
test("the footer links to the website builder in a new tab", () => {
  const footer = readFileSync(new URL("../src/components/Footer.tsx", import.meta.url), "utf8");
  assert.match(footer, /<Link href="https:\/\/builder\.bun2too\.com" target="_blank" rel="noopener noreferrer">\s*Website builder\s*<\/Link>/);
});
