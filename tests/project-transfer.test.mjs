import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { backupFormat, backupLimit, createBackup, parseBackup, planRestore, createCsv } from "../lib/project-transfer.ts";

const ids = [1, 16, 41];
const entry = { status: "planned", repo: "", demo: "", memo: "한글, 쉼표\n\"따옴표\"" };
test("JSON backup round-trips all fields without CSV text escaping", () => {
  const records = { "1": { ...entry, memo: "=1+1\n 한글 " } };
  const text = createBackup(records, "2026-12-02T00:00:00.000Z");
  assert.deepEqual(parseBackup(text, ids).records, records);
  assert.equal(parseBackup(text, ids).exportedAt, "2026-12-02T00:00:00.000Z");
});
test("legacy raw records and UTF-8 BOM are supported", () => {
  const parsed = parseBackup("\uFEFF" + JSON.stringify({ "1": entry }), ids);
  assert.equal(parsed.legacy, true);
  assert.deepEqual(parsed.records, { "1": entry });
});
test("unknown versions, invalid metadata and missing records are rejected", () => {
  for (const value of [
    { format: backupFormat, version: 2, exportedAt: "2026-12-02", records: {} },
    { format: backupFormat, version: 1, exportedAt: "not-a-date", records: {} },
    { format: backupFormat, version: 1, exportedAt: "2026-12-02", unexpected: {} },
  ]) assert.throws(() => parseBackup(JSON.stringify(value), ids));
});
test("malformed JSON, wrong roots, unknown IDs and partial records are rejected as a whole", () => {
  for (const text of ["{broken", "[]", "null", "42", JSON.stringify({ "99": entry }), JSON.stringify({ "1": entry, "16": { status: "done" } })]) {
    assert.throws(() => parseBackup(text, ids));
  }
});
test("unsafe URLs and oversized memo are not imported", () => {
  for (const record of [{ ...entry, demo: "javascript:alert(1)" }, { ...entry, memo: "가".repeat(2001) }]) {
    assert.throws(() => parseBackup(JSON.stringify({ "1": record }), ids));
  }
});
test("file limit is checked in UTF-8 bytes as well as characters", () => {
  assert.throws(() => parseBackup(" ".repeat(backupLimit + 1), ids));
  assert.throws(() => parseBackup(JSON.stringify({ extra: "가".repeat(340000) }), ids), /1MB/);
});
test("merge preserves absent records; replace resets them", () => {
  const current = { "1": entry, "41": { ...entry, status: "done" } };
  const incoming = { "16": { ...entry, status: "building" }, "41": entry };
  const before = JSON.stringify({ current, incoming });
  const merge = planRestore(current, incoming, "merge");
  assert.deepEqual(merge.added, ["16"]); assert.deepEqual(merge.changed, ["41"]);
  assert.deepEqual(merge.removed, []); assert.equal(Object.keys(merge.records).length, 3);
  const replace = planRestore(current, incoming, "replace");
  assert.deepEqual(replace.removed, ["1"]); assert.equal(Object.keys(replace.records).length, 2);
  assert.equal(JSON.stringify({ current, incoming }), before);
});
test("empty backups have explicit merge and replace outcomes", () => {
  assert.deepEqual(parseBackup(createBackup({}), ids).records, {});
  assert.deepEqual(planRestore({ "1": entry }, {}, "merge").records, { "1": entry });
  assert.deepEqual(planRestore({ "1": entry }, {}, "replace").removed, ["1"]);
});
test("CSV has BOM, CRLF rows and correct comma, quote and newline escaping", () => {
  assert.equal(createCsv([["메모", "주소"], ["쉼표, 줄", '첫 줄\n"둘째"']]), '\uFEFF"메모","주소"\r\n"쉼표, 줄","첫 줄\n""둘째"""');
});
test("CSV formula prefixes and leading controls are emitted as text", () => {
  for (const value of ["=1+1", "+SUM(1,2)", "-1+2", "@SUM(1)", "  =1", "\ttext", "\rtext", "\u0000=1", "\n=1"]) {
    assert.ok(createCsv([[value]]).startsWith('\uFEFF"\''), value);
  }
  assert.equal(createCsv([["일반 메모"]]), '\uFEFF"일반 메모"');
});
test("the browser QA fixtures exercise a valid backup and an unsupported version", () => {
  assert.equal(Object.keys(parseBackup(readFileSync(new URL("./fixtures/backup-valid.json", import.meta.url), "utf8"), ids).records).length, 2);
  assert.throws(() => parseBackup(readFileSync(new URL("./fixtures/backup-invalid.json", import.meta.url), "utf8"), ids), /버전/);
});
