import test from "node:test";
import assert from "node:assert/strict";
import { projects, categories } from "../lib/projects.ts";
import { filterProjects, defaultFilters } from "../lib/project-filters.ts";

const names = Object.fromEntries(categories.map(category => [category.id, category.name]));
const find = (patch = {}, records = {}) => filterProjects(projects, records, { ...defaultFilters, ...patch }, names);

test("empty and whitespace searches preserve all projects", () => {
  assert.equal(find().length, 50);
  assert.equal(find({ query: " \t " }).length, 50);
});
test("number-only queries match one exact ID, including padded IDs", () => {
  for (const query of ["1", "01", "#01", " 001 "]) assert.deepEqual(find({ query }).map(project => project.id), [1]);
  assert.equal(find({ query: "999" }).length, 0);
});
test("search is case-insensitive and normalizes Korean Unicode", () => {
  assert.deepEqual(find({ query: "ai TEAM office" }).map(project => project.id), [11]);
  assert.deepEqual(find({ query: "현주에듀랩".normalize("NFD") }).map(project => project.id), [2, 41]);
});
test("multiple terms use AND and search metadata across fields", () => {
  assert.deepEqual(find({ query: "지역사업 카페 소개형" }).map(project => project.id), [16]);
  assert.equal(find({ query: "카페 강사" }).length, 0);
});
test("category, type and query combine without overriding each other", () => {
  assert.deepEqual(find({ query: "AI", category: "education", type: "예약·관리형" }).map(project => project.id), [1, 3]);
  assert.equal(find({ query: "카페", category: "education" }).length, 0);
});
test("progress combines building and review; completed excludes both", () => {
  const records = { "1": { status: "building" }, "2": { status: "review" }, "3": { status: "done" } };
  assert.deepEqual(find({ phase: "진행 중" }, records).map(project => project.id), [1, 2]);
  assert.deepEqual(find({ phase: "완료된 프로젝트" }, records).map(project => project.id), [3]);
});
test("priority is data-driven and combines with category", () => {
  assert.deepEqual(find({ phase: "우선 제작", category: "education" }).map(project => project.id), [1, 2]);
});

test("connection filters distinguish primary and related works without double counting", () => {
  assert.deepEqual(find({ connection: "connected" }).map(project => project.id), [1, 2, 3, 6, 31, 41, 50]);
  assert.deepEqual(find({ connection: "primary" }).map(project => project.id), [1, 2, 6, 31, 41, 50]);
  assert.deepEqual(find({ connection: "related" }).map(project => project.id), [1, 3, 6]);
});

test("connection combines with category, type, query and personal progress", () => {
  const records = { "1": { status: "building" }, "3": { status: "done" }, "16": { status: "done" } };
  assert.deepEqual(find({ connection: "connected", category: "education", type: "예약·관리형", query: "AI", phase: "완료된 프로젝트" }, records).map(project => project.id), [3]);
  assert.deepEqual(find({ connection: "related", query: "바이브 코딩" }).map(project => project.id), [3]);
  assert.equal(find({ connection: "connected", category: "local" }).length, 0);
});

test("connection is a catalog property independent of personal URL and completion", () => {
  const records = { "16": { status: "done", demo: "https://example.com/", repo: "https://github.com/example/repo" } };
  assert.equal(find({ connection: "connected", query: "#16" }, records).length, 0);
  assert.deepEqual(find({ connection: "connected", query: "#3" }).map(project => project.id), [3]);
  const withNoRelated = projects.map(project => ({ ...project, published: undefined, related: [] }));
  assert.equal(filterProjects(withNoRelated, records, { ...defaultFilters, connection: "connected" }, names).length, 0);
});

test("clearing only connection preserves other criteria; full defaults restore the catalog", () => {
  const filters = { ...defaultFilters, connection: "connected", category: "local", query: "카페" };
  assert.equal(find(filters).length, 0);
  assert.deepEqual(find({ ...filters, connection: "all" }).map(project => project.id), [16]);
  assert.equal(find({ ...defaultFilters }).length, 50);
  assert.equal(defaultFilters.connection, "all");
});
test("special characters are literal and inputs are not mutated", () => {
  const filters = { ...defaultFilters, query: "[.*" };
  const records = { "1": { status: "done" } };
  const before = JSON.stringify({ projects, records, filters });
  assert.equal(filterProjects(projects, records, filters, names).length, 0);
  assert.equal(JSON.stringify({ projects, records, filters }), before);
});
