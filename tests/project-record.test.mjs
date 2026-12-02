import test from "node:test";
import assert from "node:assert/strict";
import { parseProjectUrl, prepareProjectRecord, validateProjectRecord, memoLimit, urlLimit } from "../lib/project-record.ts";

const blank = { status: "planned", repo: "", demo: "", memo: "" };

test("optional empty URLs are accepted and HTTP(S) links are canonicalized", () => {
  assert.deepEqual(parseProjectUrl(" ", "demo"), { href: null, error: null });
  assert.equal(parseProjectUrl(" HTTPS://EXAMPLE.COM/path ", "demo").href, "https://example.com/path");
  assert.equal(parseProjectUrl("http://localhost:3000", "demo").href, "http://localhost:3000/");
});
test("script, data, file, relative and incomplete scheme URLs are rejected", () => {
  for (const value of ["javascript:alert(1)", "data:text/html,test", "file:///C:/test", "//example.com", "example.com", "https:example.com", "https://"]) {
    assert.equal(parseProjectUrl(value, "demo").href, null, value);
    assert.ok(parseProjectUrl(value, "demo").error, value);
  }
});
test("credentials, internal spaces, control characters and backslashes are rejected", () => {
  for (const value of ["https://user:secret@example.com", "https://example.com/a b", "https://exa\nmple.com", "https://example.com\\path"]) {
    assert.ok(parseProjectUrl(value, "demo").error);
  }
});
test("GitHub requires an HTTPS repository root rather than another host or subpage", () => {
  assert.equal(parseProjectUrl("https://github.com/c7609chj8-dot/web50-studio.git", "repo").error, null);
  for (const value of ["http://github.com/a/b", "https://github.com.evil.test/a/b", "https://github.com/a", "https://github.com/a/b/issues", "https://example.com/a/b"]) {
    assert.ok(parseProjectUrl(value, "repo").error, value);
  }
});
test("URL length and non-string legacy inputs are validated without throwing", () => {
  assert.ok(parseProjectUrl(`https://example.com/${"a".repeat(urlLimit)}`, "demo").error);
  assert.ok(parseProjectUrl(17, "demo").error);
});
test("memo limit and status are enforced", () => {
  assert.deepEqual(validateProjectRecord({ ...blank, memo: "가".repeat(memoLimit) }), {});
  assert.ok(validateProjectRecord({ ...blank, memo: "가".repeat(memoLimit + 1) }).memo);
  assert.ok(validateProjectRecord({ ...blank, status: "unknown" }).status);
});
test("an invalid record cannot produce a value to save", () => {
  const input = { ...blank, status: "done", memo: "수정 중", demo: "javascript:alert(1)" };
  const result = prepareProjectRecord(input);
  assert.equal(result.value, null);
  assert.ok(result.errors.demo);
});
test("preparing a record preserves memo formatting and does not mutate input", () => {
  const input = { ...blank, repo: " https://github.com/a/b ", demo: "HTTPS://EXAMPLE.COM", memo: " 첫 줄\n둘째 줄 " };
  const before = JSON.stringify(input);
  const result = prepareProjectRecord(input);
  assert.equal(result.value.repo, "https://github.com/a/b");
  assert.equal(result.value.demo, "https://example.com/");
  assert.equal(result.value.memo, input.memo);
  assert.equal(JSON.stringify(input), before);
});
