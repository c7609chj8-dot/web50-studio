"use client";

import { useRef, useState, type ReactNode } from "react";
import { Modal } from "@/components/Modal";
import { ExternalLink, X } from "lucide-react";
import { categories, statusNames, type Project } from "@/lib/projects";
import { memoLimit, urlLimit, parseProjectUrl, prepareProjectRecord, validateProjectRecord, type RecordEntry } from "@/lib/project-record";

type Props = { project: Project; record: RecordEntry; icon: ReactNode; onSave: (value: RecordEntry) => boolean; onClose: () => void; storageError?: string; saveBlockedReason?: string };

export function ProjectDetail({ project, record, icon, onSave, onClose, storageError, saveBlockedReason }: Props) {
  const dialog = useRef<HTMLDialogElement>(null);
  const repoInput = useRef<HTMLInputElement>(null);
  const demoInput = useRef<HTMLInputElement>(null);
  const memoInput = useRef<HTMLTextAreaElement>(null);
  const [draft, setDraft] = useState<RecordEntry>({ ...record });
  const [submitted, setSubmitted] = useState(false);
  const errors = validateProjectRecord(draft);
  const repoLink = parseProjectUrl(record.repo, "repo").href;
  const demoLink = parseProjectUrl(record.demo, "demo").href;
  const memoLength = typeof draft.memo === "string" ? draft.memo.length : 0;

  const showError = (key: "repo" | "demo" | "memo") => Boolean(submitted && errors[key]);
  return (
    <Modal dialogRef={dialog} labelledBy="detail-heading" describedBy="detail-edit-hint" onClose={onClose}>
      <div className="detail-header"><span>프로젝트 {String(project.id).padStart(2, "0")}</span><button type="button" data-initial-focus="true" aria-label="변경 취소하고 닫기" onClick={onClose}><X size={21} /></button></div>
      <div className="detail-body">
        <div className="detail-icon" style={{ color: project.accent, background: `${project.accent}18` }} aria-hidden="true">{icon}</div>
        <span className="detail-category">{categories.find(category => category.id === project.category)?.name} · {project.type}</span>
        <h2 id="detail-heading">{project.name}</h2>
        <p className="detail-description">{project.description}</p>
        <p className="detail-difficulty">난이도: {project.difficulty}</p>
        {project.published ? <section className="published-project" aria-labelledby="published-heading">
          <h3 id="published-heading">연결된 홈페이지 · {project.published.name}</h3>
          <p>{project.published.description}</p>
          <div className="published-project-links">
            <a href={project.published.website} target="_blank" rel="noopener noreferrer">{project.published.name} 사이트 열기 <ExternalLink size={16} aria-hidden="true" /><span className="sr-only"> (새 창)</span></a>
            <a href={project.published.repo} target="_blank" rel="noopener noreferrer">GitHub 저장소 보기 <ExternalLink size={16} aria-hidden="true" /><span className="sr-only"> (새 창)</span></a>
          </div>
        </section> : null}
        {project.related?.length ? <section className="published-project" aria-labelledby="related-heading">
          <h3 id="related-heading">관련 작품·별도 버전</h3>
          <p>아래 작품은 참고용 연결입니다. 이 프로젝트의 모든 목표 기능이 구현됐다는 의미는 아닙니다.</p>
          {project.related.map(site => <article className="related-project" key={site.repo}>
            <h4>{site.name} <span className="related-kind">{site.kind}</span></h4>
            <p>{site.description}</p>
            <div className="published-project-links">
              <a href={site.website} target="_blank" rel="noopener noreferrer">{site.name} 열기 <ExternalLink size={16} aria-hidden="true" /><span className="sr-only"> (새 창)</span></a>
              <a href={site.repo} target="_blank" rel="noopener noreferrer">{site.name} 소스 보기 <ExternalLink size={16} aria-hidden="true" /><span className="sr-only"> (새 창)</span></a>
            </div>
          </article>)}
        </section> : null}
        <h3 className="detail-subheading">핵심 기능</h3><ul className="detail-features">{project.features.map(feature => <li key={feature}>{feature}</li>)}</ul>
        <p id="detail-edit-hint" className="detail-edit-hint">수정 후 저장하고 닫기를 누르면 반영됩니다. 취소·닫기·Escape는 수정 내용을 버립니다.</p>
        <form noValidate onSubmit={event => {
          event.preventDefault(); setSubmitted(true);
          const result = prepareProjectRecord(draft);
          if (!result.value) {
            if (result.errors.status) dialog.current?.querySelector<HTMLInputElement>('input[name="project-status"]')?.focus();
            else if (result.errors.repo) repoInput.current?.focus();
            else if (result.errors.demo) demoInput.current?.focus();
            else if (result.errors.memo) memoInput.current?.focus();
            return;
          }
          if (onSave(result.value)) onClose();
        }}>
          <fieldset className="detail-status"><legend>프로젝트 진행 상태</legend><div className="status-picker">{(Object.keys(statusNames) as RecordEntry["status"][]).map(status => <label key={status}><input type="radio" name="project-status" value={status} checked={draft.status === status} onChange={() => setDraft({ ...draft, status })} />{statusNames[status]}</label>)}</div>{submitted && errors.status ? <p className="field-error" role="alert">{errors.status}</p> : null}</fieldset>
          <label className="detail-label" htmlFor="detail-repo">GitHub 저장소 URL <span>(선택)</span></label>
          <input ref={repoInput} className="detail-input" id="detail-repo" type="url" maxLength={urlLimit} placeholder="https://github.com/username/repository" value={draft.repo} aria-invalid={showError("repo")} aria-describedby={showError("repo") ? "repo-hint repo-error" : "repo-hint"} onChange={event => setDraft({ ...draft, repo: event.target.value })} />
          <p id="repo-hint" className="field-hint">GitHub 저장소의 HTTPS 주소를 입력하세요. 저장소의 실제 존재 여부는 확인하지 않습니다.</p>
          {showError("repo") ? <p id="repo-error" className="field-error" role="alert">{errors.repo}</p> : null}
          <label className="detail-label" htmlFor="detail-demo">배포 사이트 URL <span>(선택)</span></label>
          <input ref={demoInput} className="detail-input" id="detail-demo" type="url" maxLength={urlLimit} placeholder="https://example.com" value={draft.demo} aria-invalid={showError("demo")} aria-describedby={showError("demo") ? "demo-hint demo-error" : "demo-hint"} onChange={event => setDraft({ ...draft, demo: event.target.value })} />
          <p id="demo-hint" className="field-hint">http:// 또는 https:// 주소만 사용할 수 있습니다.</p>
          {showError("demo") ? <p id="demo-error" className="field-error" role="alert">{errors.demo}</p> : null}
          <label className="detail-label" htmlFor="detail-memo">메모 <span>(선택)</span></label>
          <textarea ref={memoInput} className="detail-input" id="detail-memo" rows={4} maxLength={memoLimit} value={draft.memo} placeholder="다음 작업이나 참고 내용을 적어두세요." aria-invalid={showError("memo")} aria-describedby={showError("memo") ? "memo-count memo-error" : "memo-count"} onChange={event => setDraft({ ...draft, memo: event.target.value })} />
          <p id="memo-count" className="field-hint memo-count">{memoLength.toLocaleString()} / {memoLimit.toLocaleString()}자</p>
          {showError("memo") ? <p id="memo-error" className="field-error" role="alert">{errors.memo}</p> : null}
          {submitted && Object.keys(errors).length ? <p className="field-error" role="alert">입력 오류를 수정한 뒤 다시 저장해 주세요.</p> : null}
          <p className="detail-edit-hint">기록은 현재 브라우저에만 보관됩니다. 다른 기기와 공유되지 않습니다.</p>
          {storageError || saveBlockedReason ? <p className="field-error" role="alert">{storageError || saveBlockedReason}</p> : null}
          <div className="detail-saved-links" aria-label="기존 등록 주소">{repoLink ? <a href={repoLink} target="_blank" rel="noopener noreferrer">기존 GitHub 열기 <ExternalLink size={14} aria-hidden="true" /><span className="sr-only"> (새 창)</span></a> : null}{demoLink ? <a href={demoLink} target="_blank" rel="noopener noreferrer">기존 사이트 열기 <ExternalLink size={14} aria-hidden="true" /><span className="sr-only"> (새 창)</span></a> : null}</div>
          <div className="modal-actions"><button type="button" className="detail-cancel" onClick={onClose}>취소</button><button type="submit" disabled={Boolean(saveBlockedReason)}>저장하고 닫기</button></div>
        </form>
      </div>
    </Modal>
  );
}
