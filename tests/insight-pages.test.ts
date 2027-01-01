import test from "node:test";
import assert from "node:assert/strict";
import {
  archiveAfterDays,
  defaultPageSize,
  inView,
  pageHref,
  pageNumbers,
  pageSizes,
  paginate,
  readQuery,
} from "../src/lib/insight-pages";

const now = Date.parse("2027-01-01T12:00:00Z");
const aged = (days: number) => ({
  published_at: new Date(now - days * 86_400_000).toISOString(),
});
test("every article is in exactly one view, and the limit can be changed", () => {
  const articles = [aged(0), aged(59.9), aged(60), aged(60.1), aged(400)];
  assert.equal(inView(articles, "latest", now, 60).length, 3);
  assert.equal(inView(articles, "archive", now, 60).length, 2);
  assert.equal(inView(articles, "archive", now, 30).length, 4);
  assert.equal(inView([{ published_at: "bad" }], "latest", now).length, 1);
});
test("unexpected addresses fall back to the first page of ten", () => {
  for (const bad of ["0", "-1", "1e3", "abc", "99999", "", ["2", "3"]])
    assert.deepEqual(readQuery({ page: bad, per: bad }), { page: 1, per: 10 });
  assert.deepEqual(readQuery({ page: "3", per: "20" }), { page: 3, per: 20 });
  assert.equal(readQuery({ per: "7" }).per, defaultPageSize);
});
test("pages cover every article once", () => {
  const items = Array.from({ length: 23 }, (_, i) => i);
  const all = [1, 2, 3].flatMap(
    (page) => paginate(items, { page, per: 10 }).items,
  );
  assert.deepEqual(all, items);
  const beyond = paginate(items, { page: 99, per: 10 });
  assert.deepEqual([beyond.page, beyond.first, beyond.last], [3, 21, 23]);
  assert.equal(paginate([], { page: 1, per: 10 }).first, 0);
});
test("links stay short and page numbers skip long gaps", () => {
  assert.equal(pageHref("latest", { page: 1, per: 10 }), "/insights");
  assert.equal(
    pageHref("archive", { page: 2, per: 20 }),
    "/insights/archive?page=2&per=20",
  );
  assert.deepEqual(pageNumbers(5, 12), [1, 0, 4, 5, 6, 0, 12]);
  assert.deepEqual(pageNumbers(1, 2), [1, 2]);
});
test("settings are usable", () => {
  assert.ok(Number.isInteger(archiveAfterDays) && archiveAfterDays > 0);
  assert.ok(pageSizes.includes(defaultPageSize));
});
