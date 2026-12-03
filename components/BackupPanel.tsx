"use client";

import { useRef, useState } from "react";
import { projects, statusNames } from "@/lib/projects";
import { downloadFile } from "@/lib/download-file";
import { backupLimit, createBackup, parseBackup, planRestore, type RestoreMode } from "@/lib/project-transfer";
import type { ProjectRecords, StorageSnapshot } from "@/lib/project-storage";

const ids = projects.map(project => project.id);
type Preview = ReturnType<typeof parseBackup> & { name: string; baseRecords: ProjectRecords; baseRaw: string | null };
type Props = { snapshot: StorageSnapshot; onRestore: (records: ProjectRecords, expectedRaw: string | null) => boolean };

export function BackupPanel({ snapshot, onRestore }: Props) {
  const fileInput = useRef<HTMLInputElement>(null);
  const sequence = useRef(0);
  const [preview, setPreview] = useState<Preview | null>(null);
  const [mode, setMode] = useState<RestoreMode>("merge");
  const [confirmed, setConfirmed] = useState(false);
  const [reading, setReading] = useState(false);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const canWrite = ["ready", "saved", "write-error"].includes(snapshot.phase);
  const plan = preview ? planRestore(preview.baseRecords, preview.records, mode) : null;
  const stale = Boolean(preview && preview.baseRaw !== snapshot.raw);
  return (
    <details className="backup-panel">
      <summary>백업 및 복원</summary><div className="backup-content">
      <p>JSON은 기록 복원용, CSV는 전체 프로젝트 현황 확인용입니다. 파일은 브라우저에서 처리하며 서버에 전송하지 않습니다.</p>
      <div className="backup-toolbar">
        <button type="button" className="outline-button" disabled={!canWrite} onClick={() => {
          setError(""); setNotice("");
          try {
            const text = createBackup(snapshot.records);
            parseBackup(text, ids);
            downloadFile("project50-backup.json", text, "application/json;charset=utf-8");
            setNotice("JSON 다운로드를 요청했습니다. 다운로드한 파일을 별도로 보관하세요.");
          } catch (failure) { setError(`백업 입력 기준을 확인해 주세요. ${failure instanceof Error ? failure.message : "백업을 만들지 못했습니다."} 필요하면 아래에서 불러온 원본을 보관하세요.`); }
        }}>JSON 백업 내려받기</button>
        <label className="backup-file-label" htmlFor="backup-file">복원할 JSON 파일 선택 (1MB 이하)</label>
        <input ref={fileInput} id="backup-file" type="file" accept=".json,application/json" aria-describedby="backup-import-hint" onClick={event => { event.currentTarget.value = ""; }} onChange={async event => {
          const file = event.target.files?.[0];
          if (!file) return;
          const token = ++sequence.current;
          setPreview(null); setMode("merge"); setConfirmed(false); setError(""); setNotice(""); setReading(true);
          try {
            if (file.size > backupLimit) throw new Error("파일은 1MB 이하로 선택해 주세요.");
            const parsed = parseBackup(await file.text(), ids);
            if (token === sequence.current) setPreview({ ...parsed, name: file.name, baseRecords: snapshot.records, baseRaw: snapshot.raw });
          } catch (failure) {
            if (token === sequence.current) setError(failure instanceof Error ? failure.message : "파일을 읽지 못했습니다.");
          } finally { if (token === sequence.current) setReading(false); }
        }} />
      </div>
      <p id="backup-import-hint" className="field-hint">파일을 선택해도 기록은 바뀌지 않습니다. 미리보기 확인 후 복원 적용을 눌러야 저장됩니다. 복원 전 현재 JSON 백업을 내려받는 것을 권장합니다.</p>
      {reading ? <p role="status">파일을 확인하는 중입니다.</p> : null}
      {error ? <div className="field-error" role="alert">{error}{snapshot.raw !== null ? <button type="button" className="outline-button" onClick={() => downloadFile("project50-original.json", snapshot.raw ?? "", "application/json;charset=utf-8")}>불러온 원본 보관</button> : null}</div> : null}
      {notice ? <p className="backup-notice" role="status">{notice}</p> : null}
      {!canWrite ? <p className="field-error">저장 상태를 먼저 확인하고 기록을 다시 불러오세요. 현재는 백업 생성과 복원 적용을 중지했습니다.</p> : null}
      {preview && plan ? <div className="backup-preview" aria-label="복원 미리보기">
        <h3>복원 미리보기</h3><p className="backup-filename">파일: {preview.name}</p>
        <p>{preview.legacy ? "기존 원본 기록 형식" : `백업 시각: ${new Date(preview.exportedAt ?? "").toLocaleString("ko-KR", { timeZone: "Asia/Seoul" })}`} · 기록 {Object.keys(preview.records).length}개</p>
        <fieldset className="restore-mode"><legend>복원 방식</legend>
          <label><input type="radio" name="restore-mode" value="merge" checked={mode === "merge"} onChange={() => { setMode("merge"); setConfirmed(false); }} />합치기: 같은 프로젝트는 파일 내용으로 변경</label>
          <label><input type="radio" name="restore-mode" value="replace" checked={mode === "replace"} onChange={() => { setMode("replace"); setConfirmed(false); }} />전체 교체: 파일에 없는 기록은 초기화</label>
        </fieldset>
        <p role="status">신규 {plan.added.length}개 · 변경 {plan.changed.length}개 · 동일 {plan.unchanged.length}개 · 초기화 {plan.removed.length}개 · 적용 후 저장 기록 {Object.keys(plan.records).length}개</p>
        {plan.removed.length ? <p className="field-error">초기화할 프로젝트: {plan.removed.map(id => projects.find(project => String(project.id) === id)?.name ?? id).join(", ")}. 상태·주소·메모가 기본값으로 돌아갑니다.</p> : null}
        <div className="backup-table-wrap" tabIndex={0} role="region" aria-label="복원 기록 표"><table><caption>파일에 포함된 프로젝트 기록</caption><thead><tr><th scope="col">프로젝트</th><th scope="col">현재 상태</th><th scope="col">복원 상태</th></tr></thead><tbody>{Object.entries(preview.records).map(([id, entry]) => <tr key={id}><th scope="row">{projects.find(project => String(project.id) === id)?.name}</th><td>{preview.baseRecords[id] ? statusNames[preview.baseRecords[id].status] : "기록 없음"}</td><td>{statusNames[entry.status]}</td></tr>)}</tbody></table></div>
        <details className="restore-records"><summary>복원할 주소·메모 확인</summary>{Object.entries(preview.records).map(([id, entry]) => <article key={id}><h4>{projects.find(project => String(project.id) === id)?.name}</h4><dl><dt>GitHub</dt><dd>{entry.repo || "없음"}</dd><dt>사이트</dt><dd>{entry.demo || "없음"}</dd><dt>메모</dt><dd className="restore-memo">{entry.memo || "없음"}</dd></dl></article>)}</details>
        <p className="field-hint">표의 기록은 상태뿐 아니라 URL·메모도 파일 내용으로 반영합니다. 이전 원본이 있으면 이 브라우저에 별도로 보관한 뒤 적용합니다.</p>
        {stale ? <p className="field-error" role="alert">미리보기 이후 기록이 바뀌었습니다. 현재 기록을 다시 불러오고 파일을 다시 선택하세요.</p> : null}
        <label className="restore-confirm"><input type="checkbox" checked={confirmed} onChange={event => setConfirmed(event.target.checked)} />미리보기의 변경 내용을 확인했습니다</label>
        <div className="backup-toolbar"><button type="button" className="outline-button" disabled={!canWrite || !confirmed || stale || reading} onClick={() => {
          if (onRestore(plan.records, preview.baseRaw)) {
            setPreview(null); setConfirmed(false); setNotice("JSON 기록 복원을 완료했습니다."); setError("");
            if (fileInput.current) fileInput.current.value = "";
          } else setError("복원하지 못했습니다. 기존 화면 기록을 갱신하지 않았습니다. 저장 상태 안내를 확인한 뒤 다시 시도하세요.");
        }}>복원 적용</button><button type="button" className="outline-button" onClick={() => { sequence.current++; setPreview(null); setConfirmed(false); setReading(false); setError(""); if (fileInput.current) fileInput.current.value = ""; }}>가져오기 취소</button></div>
      </div> : null}
      </div>
    </details>
  );
}
