import { prepareProjectRecord } from "./project-record.ts";
import { decodeProjectRecords, type ProjectRecords } from "./project-storage.ts";

export const backupFormat = "project50-studio-backup";
export const backupLimit = 1_000_000;
export type RestoreMode = "merge" | "replace";

export function createBackup(records: ProjectRecords, exportedAt = new Date().toISOString()) {
  return JSON.stringify({ format: backupFormat, version: 1, exportedAt, records }, null, 2);
}

export function parseBackup(text: string, ids: readonly number[]): { records: ProjectRecords; exportedAt: string | null; legacy: boolean } {
  if (text.length > backupLimit || new TextEncoder().encode(text).byteLength > backupLimit) throw new Error("파일은 1MB 이하로 선택해 주세요.");
  let parsed: unknown;
  try { parsed = JSON.parse(text.replace(/^\uFEFF/, "")); } catch { throw new Error("올바른 JSON 파일이 아닙니다. 기존 기록은 변경하지 않았습니다."); }
  if (!parsed || typeof parsed !== "object" || Array.isArray(parsed)) throw new Error("프로젝트 기록 형식의 JSON 파일을 선택해 주세요.");
  const root = parsed as Record<string, unknown>;
  let exportedAt: string | null = null;
  const legacy = !("format" in root || "version" in root || "records" in root);
  if (!legacy) {
    if (root.format !== backupFormat || root.version !== 1) throw new Error("지원하지 않는 백업 형식 또는 버전입니다.");
    if (Object.keys(root).length !== 4 || typeof root.exportedAt !== "string" || Number.isNaN(Date.parse(root.exportedAt))) throw new Error("백업 파일의 날짜 또는 필수 정보가 올바르지 않습니다.");
    exportedAt = root.exportedAt;
  }
  const recordText = JSON.stringify(legacy ? root : root.records);
  if (typeof recordText !== "string") throw new Error("백업 파일에 기록 정보가 없습니다.");
  const decoded = decodeProjectRecords(recordText, ids);
  if (decoded.phase !== "ready") throw new Error("알 수 없는 프로젝트나 잘못된 항목이 있습니다. 일부만 복원하지 않았으며 기존 기록도 변경하지 않았습니다.");
  const records: ProjectRecords = {};
  for (const [id, record] of Object.entries(decoded.records)) {
    const prepared = prepareProjectRecord(record);
    if (!prepared.value) throw new Error(`프로젝트 ${id}: ${Object.values(prepared.errors)[0]}`);
    records[id] = prepared.value;
  }
  return { records, exportedAt, legacy };
}

export function planRestore(current: ProjectRecords, incoming: ProjectRecords, mode: RestoreMode) {
  const records = mode === "merge" ? { ...current, ...incoming } : { ...incoming };
  const added = Object.keys(incoming).filter(id => !(id in current));
  const changed = Object.keys(incoming).filter(id => id in current && JSON.stringify(current[id]) !== JSON.stringify(incoming[id]));
  const unchanged = Object.keys(incoming).filter(id => id in current && JSON.stringify(current[id]) === JSON.stringify(incoming[id]));
  const removed = mode === "replace" ? Object.keys(current).filter(id => !(id in incoming)) : [];
  return { records, added, changed, unchanged, removed };
}

export function createCsv(rows: readonly (readonly string[])[]) {
  return "\uFEFF" + rows.map(row => row.map(value => {
    const safe = /^[\s\u0000-\u001f\u007f\uFEFF]*[=+\-@]/u.test(value) || /^[\t\r\n]/.test(value) ? `'${value}` : value;
    return `"${safe.replaceAll('"', '""')}"`;
  }).join(",")).join("\r\n");
}
