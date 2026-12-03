"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import type { RecordEntry } from "./project-record";
import { initialStorage, projectStorageKey, readProjectStorage, writeProjectStorage, type StorageSnapshot } from "./project-storage";

const browserStorage = () => window.localStorage;

export function useProjectStorage(ids: readonly number[]) {
  const [snapshot, setSnapshot] = useState<StorageSnapshot>(initialStorage);
  const current = useRef(snapshot);
  const commit = useCallback((next: StorageSnapshot) => { current.current = next; setSnapshot(next); }, []);
  const reload = useCallback(() => {
    const next = readProjectStorage(browserStorage, ids);
    commit(next.phase === "read-error" ? { ...next, records: current.current.records, raw: current.current.raw } : next);
  }, [commit, ids]);
  useEffect(() => {
    reload();
    function changed(event: StorageEvent) {
      if (event.storageArea !== window.localStorage) return;
      if ((event.key === projectStorageKey || event.key === null) && event.newValue !== current.current.raw) {
        commit({ ...current.current, phase: "conflict", message: "다른 탭에서 기록이 변경되거나 삭제됐습니다. 이 화면에서는 저장을 중지했습니다. 기록을 다시 불러오세요." });
      }
    }
    window.addEventListener("storage", changed);
    return () => window.removeEventListener("storage", changed);
  }, [commit, reload]);

  const saveRecord = useCallback((id: number, record: RecordEntry) => {
    if (!ids.includes(id)) return false;
    const before = current.current;
    const next = writeProjectStorage(browserStorage, before, { ...before.records, [String(id)]: record });
    commit(next);
    return next !== before && next.phase === "saved";
  }, [commit, ids]);
  const recover = useCallback(() => {
    const before = current.current;
    if (before.phase !== "corrupt") return;
    const key = `${projectStorageKey}-recovery-${Date.now()}-${crypto.randomUUID()}`;
    commit(writeProjectStorage(browserStorage, before, before.records, key));
  }, [commit]);
  const restoreRecords = useCallback((records: StorageSnapshot["records"], expectedRaw: string | null) => {
    const before = current.current;
    if (!["ready", "saved", "write-error"].includes(before.phase)) return false;
    if (before.raw !== expectedRaw) {
      commit({ ...before, phase: "conflict", message: "미리보기 이후 기록이 바뀌었습니다. 다시 불러온 뒤 파일을 다시 선택해 주세요." });
      return false;
    }
    const backupKey = `${projectStorageKey}-before-import-${Date.now()}-${crypto.randomUUID()}`;
    const next = writeProjectStorage(browserStorage, before, records, backupKey);
    commit(next.phase === "saved" && next !== before ? { ...next, message: "JSON 기록을 복원했습니다. 이전 원본이 있으면 이 브라우저에 별도로 보관했습니다." } : next);
    return next !== before && next.phase === "saved";
  }, [commit]);
  return { snapshot, saveRecord, reload, recover, restoreRecords };
}
