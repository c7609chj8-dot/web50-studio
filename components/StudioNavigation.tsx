"use client";

import type { ReactNode } from "react";
import { CalendarDays, CircleHelp, Grid2X2, Layers3, LayoutDashboard, Target, X } from "lucide-react";
import { categories, projects, type CategoryId } from "@/lib/projects";
import { Modal } from "@/components/Modal";

type Props = { view: "overview" | "projects" | "roadmap"; category: CategoryId | "all"; completed: number; open: boolean; onClose: () => void; onNavigate: (view: Props["view"]) => void; onProjects: (category: CategoryId) => void; onHelp: () => void; icon: (name: string, size: number) => ReactNode };
function NavigationContent({ view, category, completed, onNavigate, onProjects, onHelp, icon }: Props) {
  return <>
    <button type="button" className="brand" onClick={() => onNavigate("overview")} aria-label="대시보드 홈"><span className="brand-mark" aria-hidden="true"><Layers3 size={23} /></span><span><b>PROJECT <em>50</em></b><small>WEBSITE STUDIO</small></span></button>
    <div className="sidebar-section-label">WORKSPACE</div>
    <nav className="sidebar-nav" aria-label="주요 메뉴">
      <button type="button" className={view === "overview" ? "nav-item active" : "nav-item"} aria-current={view === "overview" ? "page" : undefined} onClick={() => onNavigate("overview")}><LayoutDashboard size={19} aria-hidden="true" />대시보드</button>
      <button type="button" className={view === "projects" && category === "all" ? "nav-item active" : "nav-item"} aria-current={view === "projects" && category === "all" ? "page" : undefined} onClick={() => onNavigate("projects")}><Grid2X2 size={19} aria-hidden="true" />전체 프로젝트<span className="nav-count">{projects.length}</span></button>
      <button type="button" className={view === "roadmap" ? "nav-item active" : "nav-item"} aria-current={view === "roadmap" ? "page" : undefined} onClick={() => onNavigate("roadmap")}><CalendarDays size={19} aria-hidden="true" />제작 로드맵</button>
    </nav>
    <div className="sidebar-section-label category-label">분야<span>{categories.length}</span></div>
    <nav className="sidebar-nav categories-nav" aria-label="분야별 프로젝트">{categories.map(item => <button type="button" key={item.id} className={view === "projects" && category === item.id ? "nav-item active" : "nav-item"} aria-current={view === "projects" && category === item.id ? "page" : undefined} onClick={() => onProjects(item.id)}><span className="nav-category-symbol" style={{ color: item.color }} aria-hidden="true">{icon(item.icon, 18)}</span>{item.name}<span className="nav-count">{projects.filter(project => project.category === item.id).length}</span></button>)}</nav>
    <div className="sidebar-bottom"><div className="goal-card"><span className="goal-icon" aria-hidden="true"><Target size={19} /></span><p>우리의 목표</p><strong>아이디어를 하나씩<br />완성하는 여정</strong><span className="mini-progress" role="progressbar" aria-label="완료한 프로젝트" aria-valuemin={0} aria-valuemax={projects.length} aria-valuenow={completed}><span style={{ width: `${completed / projects.length * 100}%` }} /></span><small>{completed} / {projects.length} 프로젝트 완료</small></div><button type="button" className="sidebar-help" onClick={onHelp}><CircleHelp size={17} aria-hidden="true" />이용 가이드</button></div>
  </>;
}
export function StudioNavigation(props: Props) {
  return <>
    <aside className="sidebar" aria-label="프로젝트 탐색"><NavigationContent {...props} /></aside>
    {props.open ? <Modal id="mobile-navigation" labelledBy="mobile-navigation-heading" className="project-dialog mobile-navigation" onClose={props.onClose}>
      <div className="mobile-navigation-heading"><h2 id="mobile-navigation-heading">프로젝트 탐색</h2><button type="button" data-initial-focus="true" aria-label="메뉴 닫기" onClick={props.onClose}><X size={23} aria-hidden="true" /></button></div>
      <NavigationContent {...props} />
    </Modal> : null}
  </>;
}
