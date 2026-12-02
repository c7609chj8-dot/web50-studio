"use client";

import { useRef } from "react";
import { ChevronDown, Search, X } from "lucide-react";
import { categories, type CategoryId, type Project } from "@/lib/projects";
import { defaultFilters, phases, type Phase, type ProjectFiltersState } from "@/lib/project-filters";

type Props = {
  value: ProjectFiltersState;
  counts: Record<Phase, number>;
  onChange: (value: ProjectFiltersState) => void;
};

export function ProjectFilters({ value, counts, onChange }: Props) {
  const searchInput = useRef<HTMLInputElement>(null);
  const categoryName = categories.find(category => category.id === value.category)?.name;
  const chips = [
    ...(value.query.trim() ? [{ key: "query" as const, label: `검색: ${value.query.trim()}`, clear: "" }] : []),
    ...(value.category !== "all" ? [{ key: "category" as const, label: `분야: ${categoryName}`, clear: "all" }] : []),
    ...(value.type !== "전체 유형" ? [{ key: "type" as const, label: `유형: ${value.type}`, clear: "전체 유형" }] : []),
    ...(value.phase !== "전체 프로젝트" ? [{ key: "phase" as const, label: value.phase, clear: "전체 프로젝트" }] : []),
  ];
  const hasFilters = value.query !== "" || chips.length > 0;
  function reset() {
    onChange({ ...defaultFilters });
    searchInput.current?.focus();
  }
  return (
    <section className="filter-panel" aria-label="프로젝트 필터">
      <div className="filter-heading"><h2>프로젝트 찾기</h2><button type="button" className="text-link" disabled={!hasFilters} onClick={reset}>전체 초기화</button></div>
      <div className="filter-top">
        <div className="filter-search">
          <label htmlFor="project-search">검색어</label>
          <div className="search-box">
            <Search size={19} aria-hidden="true" />
            <input ref={searchInput} id="project-search" type="search" maxLength={120} aria-describedby="search-hint" placeholder="프로젝트명, 기능 또는 번호" value={value.query} onChange={event => onChange({ ...value, query: event.target.value })} />
            {value.query ? <button type="button" aria-label="검색어 지우기" onClick={() => { onChange({ ...value, query: "" }); searchInput.current?.focus(); }}><X size={18} aria-hidden="true" /></button> : null}
          </div>
        </div>
        <label className="filter-field">분야
          <span className="select-wrapper"><select aria-label="분야 선택" value={value.category} onChange={event => onChange({ ...value, category: event.target.value as CategoryId | "all" })}><option value="all">전체 분야</option>{categories.map(category => <option value={category.id} key={category.id}>{category.name}</option>)}</select><ChevronDown size={16} aria-hidden="true" /></span>
        </label>
        <label className="filter-field">유형
          <span className="select-wrapper"><select aria-label="유형 선택" value={value.type} onChange={event => onChange({ ...value, type: event.target.value as Project["type"] | "전체 유형" })}>{["전체 유형", "소개형", "예약·관리형", "AI·서비스형", "플랫폼형"].map(type => <option key={type}>{type}</option>)}</select><ChevronDown size={16} aria-hidden="true" /></span>
        </label>
      </div>
      <p id="search-hint" className="filter-hint">번호는 1 또는 #01로 검색하세요. 여러 검색어는 모두 포함된 프로젝트를 찾습니다. 진행 중은 개발·검수 상태입니다.</p>
      <div className="filter-tabs" role="group" aria-label="진행 조건">
        {phases.map(phase => <button type="button" key={phase} aria-pressed={value.phase === phase} className={value.phase === phase ? "tab current" : "tab"} onClick={() => onChange({ ...value, phase })}>{phase}<span className="filter-count">{counts[phase]}</span></button>)}
      </div>
      {chips.length ? <div className="active-filters" aria-label="적용된 조건">{chips.map(chip => <button type="button" key={chip.key} aria-label={`${chip.label} 조건 해제`} onClick={() => { onChange({ ...value, [chip.key]: chip.clear }); searchInput.current?.focus(); }}><span>{chip.label}</span><X size={15} aria-hidden="true" /></button>)}</div> : null}
    </section>
  );
}
