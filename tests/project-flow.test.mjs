import test from "node:test";
import assert from "node:assert/strict";
import { projects, categories } from "../lib/projects.ts";
import { prepareProjectRecord, parseProjectUrl } from "../lib/project-record.ts";
import { defaultFilters, filterProjects } from "../lib/project-filters.ts";
import { projectStorageKey, readProjectStorage, writeProjectStorage } from "../lib/project-storage.ts";
import { createBackup, parseBackup, planRestore, createCsv } from "../lib/project-transfer.ts";

const ids = projects.map(project => project.id);
const names = Object.fromEntries(categories.map(category => [category.id, category.name]));
const record = { status: "done", repo: "https://github.com/example/studio", demo: "https://example.com/", memo: '=검수, "완료"\n두 번째 줄' };
function storage() {
  const values = new Map();
  return { getItem: key => values.get(key) ?? null, setItem: (key, value) => values.set(key, value) };
}

test("edit, persist, reload, filter and JSON restore preserve the same record", () => {
  const store = storage();
  const prepared = prepareProjectRecord(record);
  assert.ok(prepared.value);
  const saved = writeProjectStorage(() => store, readProjectStorage(() => store, ids), { "41": prepared.value });
  assert.equal(saved.phase, "saved");
  const reloaded = readProjectStorage(() => store, ids);
  assert.deepEqual(filterProjects(projects, reloaded.records, { ...defaultFilters, phase: "완료된 프로젝트", query: "#41" }, names).map(project => project.id), [41]);
  const imported = parseBackup(createBackup(reloaded.records), ids);
  const target = storage();
  const restored = writeProjectStorage(() => target, readProjectStorage(() => target, ids), planRestore({}, imported.records, "replace").records);
  assert.equal(restored.phase, "saved");
  assert.deepEqual(readProjectStorage(() => target, ids).records, reloaded.records);
  assert.deepEqual(imported.records["41"], record);
  assert.match(createCsv([[imported.records["41"].memo]]), /^\uFEFF"'=검수, ""완료""\n두 번째 줄"$/);
});

test("a competing edit blocks a previously prepared restore and preserves the newer data", () => {
  const store = storage();
  const before = readProjectStorage(() => store, ids);
  const incoming = parseBackup(createBackup({ "41": record }), ids);
  const plan = planRestore(before.records, incoming.records, "replace");
  const newer = writeProjectStorage(() => store, before, { "16": { ...record, memo: "다른 창의 최신 기록" } });
  const attempted = writeProjectStorage(() => store, before, plan.records, "before-import-test");
  assert.equal(attempted.phase, "conflict");
  assert.equal(store.getItem(projectStorageKey), newer.raw);
  assert.equal(store.getItem("before-import-test"), null);
});

test("replace backup can restore the exact previous records after removing absent projects", () => {
  const store = storage();
  const original = writeProjectStorage(() => store, readProjectStorage(() => store, ids), { "16": record, "41": { ...record, status: "building" } });
  const incoming = parseBackup(createBackup({ "41": record }), ids);
  const plan = planRestore(original.records, incoming.records, "replace");
  assert.deepEqual(plan.removed, ["16"]);
  const replaced = writeProjectStorage(() => store, original, plan.records, "before-import-test");
  assert.equal(replaced.phase, "saved");
  assert.equal(store.getItem("before-import-test"), original.raw);
  const previous = parseBackup(store.getItem("before-import-test"), ids);
  const restored = writeProjectStorage(() => store, replaced, previous.records);
  assert.deepEqual(restored.records, original.records);
});

test("catalog identifiers and categories remain unique and usable by search and backups", () => {
  assert.equal(projects.length, 50);
  assert.equal(new Set(ids).size, projects.length);
  assert.equal(new Set(projects.map(project => project.slug)).size, projects.length);
  for (const project of projects) {
    assert.ok(names[project.category]);
    const sites = [...(project.published ? [project.published] : []), ...(project.related ?? [])];
    assert.equal(new Set(sites.map(site => site.website)).size, sites.length);
    for (const site of sites) {
      assert.ok(parseProjectUrl(site.website, "demo").href);
      assert.ok(parseProjectUrl(site.repo, "repo").href);
      assert.ok(filterProjects(projects, {}, { ...defaultFilters, query: site.name }, names).some(result => result.id === project.id));
    }
    assert.deepEqual(filterProjects(projects, {}, { ...defaultFilters, query: `#${project.id}` }, names).map(result => result.id), [project.id]);
  }
});
