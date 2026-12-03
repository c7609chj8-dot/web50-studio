"use client";

import type { ReactNode } from "react";
import { Activity, CheckCircle2, FolderKanban, Target } from "lucide-react";
import { categories, statusNames, type Project, type Status } from "@/lib/projects";
import { parseProjectUrl } from "@/lib/project-record";

type CardProps = {
  project: Project;
  record: { status: Status; repo: string; demo: string };
  icon: ReactNode;
  onOpen: () => void;
  recommended?: boolean;
};

export function ProjectCard({ project, record, icon, onOpen, recommended = false }: CardProps) {
  const category = categories.find(item => item.id === project.category);
  const repo = parseProjectUrl(record.repo, "repo");
  const demo = parseProjectUrl(record.demo, "demo");
  return (
    <button type="button" className="project-card" onClick={onOpen} aria-label={`${project.name} 상세 보기`} aria-describedby={`project-status-${project.id} project-description-${project.id}`}>
      <div className="project-card-top">
        <span className="project-icon" style={{ color: project.accent, background: `${project.accent}18` }} aria-hidden="true">{icon}</span>
        <span className="project-card-badges">
          {recommended ? <span className="recommendation-badge">추천</span> : null}
          <span id={`project-status-${project.id}`} className={`status status-${record.status}`}>{statusNames[record.status]}</span>
        </span>
      </div>
      <div className="project-no">{category?.name} · 프로젝트 {String(project.id).padStart(2, "0")}</div>
      <h3>{project.name}</h3>
      <p id={`project-description-${project.id}`}>{project.description}</p>
      <div className="project-tags"><span>{project.type}</span><span>난이도 {project.difficulty}</span></div>
      <div className="project-card-footer">
        <span>{repo.error || demo.error ? "등록 주소 확인 필요" : project.published ? `${project.published.name} 연결됨` : demo.href ? "배포 주소 등록됨" : repo.href ? "저장소 주소 등록됨" : project.related?.length ? `관련 작품 ${project.related.length}개` : "아직 연결된 주소 없음"}</span>
        <span className="project-card-action">상세 보기</span>
      </div>
    </button>
  );
}

export function ProjectSummary({ total, active, completed }: { total: number; active: number; completed: number }) {
  const percentage = total ? Math.round(completed / total * 100) : 0;
  const items = [
    { label: "전체 프로젝트", value: total, note: `${categories.length}개 분야의 아이디어`, icon: <FolderKanban size={21} />, tone: "blue" },
    { label: "진행 중", value: active, note: "개발·검수 상태", icon: <Activity size={21} />, tone: "purple" },
    { label: "완료", value: completed, note: "완료 상태로 표시", icon: <CheckCircle2 size={21} />, tone: "green" },
    { label: "달성률", value: `${percentage}%`, note: `기획 ${total - active - completed}개 남음`, icon: <Target size={21} />, tone: "orange" },
  ];
  return (
    <section aria-label="프로젝트 현황">
      <dl className="stats-grid">
        {items.map(item => (
          <div className="stat-card" key={item.label}>
            <dt><span className={`stat-icon ${item.tone}`} aria-hidden="true">{item.icon}</span>{item.label}</dt>
            <dd>{item.value}<small>{item.note}</small></dd>
          </div>
        ))}
      </dl>
    </section>
  );
}
