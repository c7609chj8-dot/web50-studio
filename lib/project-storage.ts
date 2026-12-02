import type { RecordEntry } from "./project-record";

export type ProjectRecords = Record<string, RecordEntry>;
export type StoragePort = Pick<Storage, "getItem" | "setItem">;
export const projectStorageKey = "website50-project-records-v1";
export type StoragePhase = "loading" | "ready" | "saved" | "corrupt" | "read-error" | "write-error" | "conflict";
export type StorageSnapshot = {
  phase: StoragePhase; records: ProjectRecords; raw: string | null; skipped: number; message: string;
};
export const initialStorage: StorageSnapshot = {
  phase: "loading", records: {}, raw: null, skipped: 0, message: "브라우저 기록을 불러오는 중입니다.",
};
const statuses = new Set(["planned", "building", "review", "done"]);
const fields = new Set(["status", "repo", "demo", "memo"]);

export function decodeProjectRecords(raw: string | null, ids: readonly number[]): Pick<StorageSnapshot, "records" | "skipped" | "phase"> {
  if (raw === null) return { records: {}, skipped: 0, phase: "ready" };
  try {
    if (raw.length > 1_000_000) throw new Error("oversized");
    const parsed: unknown = JSON.parse(raw);
    if (!parsed || typeof parsed !== "object" || Array.isArray(parsed)) throw new Error("invalid root");
    const knownIds = new Set(ids.map(String));
    const records: ProjectRecords = {};
    let skipped = 0;
    for (const [id, value] of Object.entries(parsed)) {
      if (!knownIds.has(id) || !value || typeof value !== "object" || Array.isArray(value)) { skipped++; continue; }
      const row = value as Record<string, unknown>;
      if (Object.keys(row).length !== fields.size || Object.keys(row).some(key => !fields.has(key)) ||
        typeof row.status !== "string" || !statuses.has(row.status) ||
        typeof row.repo !== "string" || typeof row.demo !== "string" || typeof row.memo !== "string") { skipped++; continue; }
      records[id] = { status: row.status as RecordEntry["status"], repo: row.repo, demo: row.demo, memo: row.memo };
    }
    return { records, skipped, phase: skipped ? "corrupt" : "ready" };
  } catch {
    return { records: {}, skipped: 1, phase: "corrupt" };
  }
}

export function readProjectStorage(getStorage: () => StoragePort, ids: readonly number[]): StorageSnapshot {
  try {
    const raw = getStorage().getItem(projectStorageKey);
    const decoded = decodeProjectRecords(raw, ids);
    return { ...decoded, raw, message: decoded.phase === "corrupt"
      ? `읽을 수 없는 항목 ${decoded.skipped}개를 표시에서 제외했습니다. 원본을 덮어쓰지 않도록 저장을 중지했습니다.`
      : "브라우저 기록을 불러왔습니다. 변경 사항은 저장 버튼을 누를 때 보관됩니다." };
  } catch {
    return { ...initialStorage, phase: "read-error", message: "브라우저 기록에 접근할 수 없습니다. 기존 기록 보호를 위해 저장을 중지했습니다. 브라우저 설정을 확인하고 다시 불러오세요." };
  }
}

function failureMessage(error: unknown) {
  return error instanceof Error && (error.name === "QuotaExceededError" || error.name === "NS_ERROR_DOM_QUOTA_REACHED")
    ? "브라우저 저장 공간이 부족합니다. 수정값은 이 창에 유지됩니다. 공간을 확보한 뒤 다시 저장하세요."
    : "브라우저에 저장하지 못했습니다. 수정값은 이 창에 유지됩니다. 접근 설정을 확인한 뒤 다시 저장하세요.";
}

export function writeProjectStorage(getStorage: () => StoragePort, snapshot: StorageSnapshot, records: ProjectRecords, backupKey?: string): StorageSnapshot {
  if (!["ready", "saved", "write-error"].includes(snapshot.phase) && !(snapshot.phase === "corrupt" && backupKey)) return snapshot;
  let storage: StoragePort;
  try {
    storage = getStorage();
    if (storage.getItem(projectStorageKey) !== snapshot.raw) return { ...snapshot, phase: "conflict", message: "다른 탭 또는 창에서 기록이 바뀌었습니다. 덮어쓰지 않았습니다. 수정 내용을 따로 보관한 뒤 취소하고 기록을 다시 불러오세요." };
  } catch {
    return { ...snapshot, phase: "read-error", message: "저장 전 기존 기록을 확인하지 못해 저장을 중지했습니다. 수정 내용을 따로 보관한 뒤 접근 설정을 확인하세요." };
  }
  try {
    if (backupKey && snapshot.raw !== null) {
      if (storage.getItem(backupKey) !== null) throw new Error("backup already exists");
      storage.setItem(backupKey, snapshot.raw);
    }
    const raw = JSON.stringify(records);
    storage.setItem(projectStorageKey, raw);
    return { phase: "saved", records, raw, skipped: 0, message: backupKey ? "원본을 별도로 보관하고 읽을 수 있는 기록을 복구했습니다." : "현재 브라우저에 기록을 저장했습니다." };
  } catch (error) {
    return { ...snapshot, phase: snapshot.phase === "corrupt" ? "corrupt" : "write-error", message: backupKey
      ? "원본 보관 또는 복구에 실패했습니다. 기존 원본을 자동 삭제하지 않았습니다. 원본 파일을 보관하고 저장 공간·접근 설정을 확인하세요."
      : failureMessage(error) };
  }
}
