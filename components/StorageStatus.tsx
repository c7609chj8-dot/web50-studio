"use client";

import type { StorageSnapshot } from "@/lib/project-storage";

type Props = { snapshot: StorageSnapshot; onReload: () => void; onRecover: () => void; onOriginal: () => void };
export function StorageStatus({ snapshot, onReload, onRecover, onOriginal }: Props) {
  const problem = !["loading", "ready", "saved"].includes(snapshot.phase);
  return (
    <section className={`storage-status ${problem ? "storage-problem" : ""}`} aria-label="브라우저 저장 상태">
      <h2>{problem ? "브라우저 기록 확인이 필요합니다" : "현재 브라우저에 기록 보관"}</h2>
      <p role={problem ? "alert" : "status"}>{snapshot.message}</p>
      {problem ? <div className="storage-actions">
        <button type="button" className="outline-button" onClick={onReload}>기록 다시 불러오기</button>
        {snapshot.phase === "corrupt" ? <>
          <button type="button" className="outline-button" onClick={onOriginal}>원본 파일 보관</button>
          <p>복구하면 읽을 수 있는 {Object.keys(snapshot.records).length}개 기록만 사용합니다. 읽지 못한 항목은 별도 보관한 원본에 남습니다.</p>
          <button type="button" className="outline-button" onClick={onRecover}>원본 보관 후 복구</button>
        </> : null}
      </div> : null}
    </section>
  );
}
