import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";

test("the homepage adds the tagged offer after its hero and only on the home route", () => {
  const contentPage = readFileSync(
    new URL("../src/components/ContentPage.tsx", import.meta.url),
    "utf8",
  );
  const cmsBlocks = readFileSync(
    new URL("../src/components/CmsBlocks.tsx", import.meta.url),
    "utf8",
  );
  const entry = readFileSync(
    new URL("../src/components/BuilderOfferEntry.tsx", import.meta.url),
    "utf8",
  );

  assert.match(contentPage, /showBuilderEntry=\{path === "\/"\}/);
  assert.match(
    cmsBlocks,
    /findIndex\(\(block\) => block\.kind === "hero"\)/,
  );
  assert.match(cmsBlocks, /showBuilderEntry=\{index === heroIndex\}/);
  assert.match(cmsBlocks, /hero-with-builder-entry/);
  assert.ok(
    cmsBlocks.indexOf("{showBuilderEntry && <BuilderOfferEntry />}") <
      cmsBlocks.indexOf('<div className="article-art"'),
    "the builder entry is placed before the hero artwork for mobile visibility",
  );
  assert.match(entry, /https:\/\/builder\.bun2too\.com\/\?src=site-home/);
  assert.match(entry, /Preview up to five pages free/);
  assert.match(entry, /no account/);
  assert.match(entry, /no account\s*\n?\s*or card/);
  assert.match(entry, /\$199 one time/);
  assert.doesNotMatch(entry, /AI/i);
});
