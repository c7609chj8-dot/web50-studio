import test from "node:test";
import assert from "node:assert/strict";
import { decodeProjectRecords, readProjectStorage, writeProjectStorage, projectStorageKey } from "../lib/project-storage.ts";

const entry = { status: "planned", repo: "", demo: "", memo: "원본 메모" };
const ids = [1, 2];
const json = JSON.stringify({ "1": entry });
function memory(raw = json) {
  const values = new Map(raw === null ? [] : [[projectStorageKey, raw]]);
  return {
    values, writes: [], readError: false, failKeys: [],
    getItem(key) { if (this.readError) throw new Error("blocked"); return values.get(key) ?? null; },
    setItem(key, value) {
      this.writes.push(key);
      if (this.failKeys.includes(key)) throw Object.assign(new Error("full"), { name: "QuotaExceededError" });
      values.set(key, value);
    },
  };
}

test("first load and empty storage never write defaults", () => {
  const store = memory(null);
  const loaded = readProjectStorage(() => store, ids);
  assert.equal(loaded.phase, "ready");
  assert.deepEqual(loaded.records, {});
  assert.deepEqual(store.writes, []);
  assert.equal(store.getItem(projectStorageKey), null);
});
test("valid legacy records load without migration writes", () => {
  const store = memory();
  assert.deepEqual(readProjectStorage(() => store, ids).records, { "1": entry });
  assert.deepEqual(store.writes, []);
});
test("broken JSON and invalid roots remain untouched and block saving", () => {
  for (const raw of ["{broken", "null", "[]", "3", '"text"', ""]) {
    const store = memory(raw);
    const snapshot = readProjectStorage(() => store, ids);
    assert.equal(snapshot.phase, "corrupt");
    assert.equal(writeProjectStorage(() => store, snapshot, {}), snapshot);
    assert.equal(store.getItem(projectStorageKey), raw);
    assert.deepEqual(store.writes, []);
  }
});
test("malformed rows are isolated while valid rows remain visible", () => {
  for (const bad of [null, [], 9, { ...entry, status: "unknown" }, { ...entry, memo: 9 }, { status: "done" }, { ...entry, extra: "preserve" }]) {
    const result = decodeProjectRecords(JSON.stringify({ "1": entry, "2": bad }), ids);
    assert.equal(result.phase, "corrupt");
    assert.equal(result.skipped, 1);
    assert.deepEqual(result.records, { "1": entry });
  }
});
test("unknown IDs and prototype keys cannot enter record state", () => {
  const result = decodeProjectRecords(`{"1":${JSON.stringify(entry)},"99":${JSON.stringify(entry)},"__proto__":{"polluted":true}}`, ids);
  assert.equal(result.skipped, 2);
  assert.deepEqual(Object.keys(result.records), ["1"]);
  assert.equal({}.polluted, undefined);
});
test("legacy strings are preserved for correction instead of truncated", () => {
  const legacy = { ...entry, demo: "javascript:alert(1)", memo: "가".repeat(2001) };
  const result = decodeProjectRecords(JSON.stringify({ "1": legacy }), ids);
  assert.equal(result.phase, "ready");
  assert.deepEqual(result.records["1"], legacy);
});
test("oversized raw storage is protected without parsing it", () => {
  assert.equal(decodeProjectRecords(" ".repeat(1_000_001), ids).phase, "corrupt");
});
test("storage getter and read failures become a blocked read state", () => {
  assert.equal(readProjectStorage(() => { throw new Error("denied"); }, ids).phase, "read-error");
  const store = memory(); store.readError = true;
  assert.equal(readProjectStorage(() => store, ids).phase, "read-error");
  assert.deepEqual(store.writes, []);
});
test("successful writes update raw snapshot and records together", () => {
  const store = memory(); const before = readProjectStorage(() => store, ids);
  const records = { ...before.records, "2": { ...entry, status: "done" } };
  const after = writeProjectStorage(() => store, before, records);
  assert.equal(after.phase, "saved");
  assert.deepEqual(JSON.parse(store.getItem(projectStorageKey)), records);
  assert.deepEqual(after.records, records);
});
test("quota failure preserves old records and allows retry", () => {
  const store = memory(); const before = readProjectStorage(() => store, ids);
  store.failKeys = [projectStorageKey];
  const changed = { "1": { ...entry, memo: "새 메모" } };
  const failed = writeProjectStorage(() => store, before, changed);
  assert.equal(failed.phase, "write-error");
  assert.match(failed.message, /공간/);
  assert.deepEqual(failed.records, before.records);
  assert.equal(store.getItem(projectStorageKey), json);
  store.failKeys = [];
  assert.equal(writeProjectStorage(() => store, failed, changed).phase, "saved");
});
test("changed or deleted data is never overwritten by a stale snapshot", () => {
  for (const currentRaw of ["{}", null]) {
    const store = memory(); const before = readProjectStorage(() => store, ids);
    if (currentRaw === null) store.values.delete(projectStorageKey); else store.values.set(projectStorageKey, currentRaw);
    assert.equal(writeProjectStorage(() => store, before, {}).phase, "conflict");
    assert.deepEqual(store.writes, []);
    assert.equal(store.getItem(projectStorageKey), currentRaw);
  }
});
test("failure to read before save prevents any write", () => {
  const store = memory(); const before = readProjectStorage(() => store, ids);
  store.readError = true;
  assert.equal(writeProjectStorage(() => store, before, {}).phase, "read-error");
  assert.deepEqual(store.writes, []);
});
test("recovery preserves exact original before writing only valid records", () => {
  const raw = JSON.stringify({ "1": entry, "2": null });
  const store = memory(raw); const before = readProjectStorage(() => store, ids);
  const after = writeProjectStorage(() => store, before, before.records, "recovery-copy");
  assert.equal(after.phase, "saved");
  assert.deepEqual(store.writes, ["recovery-copy", projectStorageKey]);
  assert.equal(store.getItem("recovery-copy"), raw);
  assert.deepEqual(JSON.parse(store.getItem(projectStorageKey)), { "1": entry });
});
test("failed backup or backup collision leaves the original unchanged", () => {
  for (const collision of [false, true]) {
    const store = memory("broken"); const before = readProjectStorage(() => store, ids);
    if (collision) store.values.set("recovery-copy", "older copy"); else store.failKeys = ["recovery-copy"];
    assert.equal(writeProjectStorage(() => store, before, {}, "recovery-copy").phase, "corrupt");
    assert.equal(store.getItem(projectStorageKey), "broken");
    assert.equal(store.writes.includes(projectStorageKey), false);
  }
});
test("failed recovery write retains both original and its backup", () => {
  const store = memory("broken"); const before = readProjectStorage(() => store, ids);
  store.failKeys = [projectStorageKey];
  assert.equal(writeProjectStorage(() => store, before, {}, "recovery-copy").phase, "corrupt");
  assert.equal(store.getItem(projectStorageKey), "broken");
  assert.equal(store.getItem("recovery-copy"), "broken");
});
