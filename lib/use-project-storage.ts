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
  return { snapshot, saveRecord, reload, recover };
}
