import type { CategoryId, Project, Status } from "./projects";

export const phases = ["전체 프로젝트", "우선 제작", "진행 중", "완료된 프로젝트"] as const;
export type Phase = typeof phases[number];
export const connectionOptions = [
  { value: "all", label: "전체 연결 상태" },
  { value: "connected", label: "연결된 작품" },
  { value: "primary", label: "대표 홈페이지" },
  { value: "related", label: "관련 작품" },
] as const;
export type Connection = typeof connectionOptions[number]["value"];
export type ProjectFiltersState = {
  query: string;
  category: CategoryId | "all";
  type: Project["type"] | "전체 유형";
  phase: Phase;
  connection: Connection;
};
export const defaultFilters: ProjectFiltersState = {
  query: "", category: "all", type: "전체 유형", phase: "전체 프로젝트", connection: "all",
};
type StatusRecords = Readonly<Record<string, { status: Status }>>;
const normalize = (text: string) => text.normalize("NFC").toLowerCase().trim();

export function filterProjects(list: readonly Project[], records: StatusRecords, filters: ProjectFiltersState, categoryNames: Readonly<Record<CategoryId, string>>) {
  const query = normalize(filters.query);
  const numberQuery = /^#?\d+$/.test(query) ? Number(query.replace(/^#/, "")) : null;
  const words = query.split(/\s+/).filter(Boolean);
  return list.filter(project => {
    if (filters.category !== "all" && project.category !== filters.category) return false;
    if (filters.type !== "전체 유형" && project.type !== filters.type) return false;
    const primary = Boolean(project.published);
    const related = Boolean(project.related?.length);
    if (filters.connection === "connected" && !primary && !related) return false;
    if (filters.connection === "primary" && !primary) return false;
    if (filters.connection === "related" && !related) return false;
    const status = records[String(project.id)]?.status ?? "planned";
    if (filters.phase === "우선 제작" && !project.recommended) return false;
    if (filters.phase === "진행 중" && status !== "building" && status !== "review") return false;
    if (filters.phase === "완료된 프로젝트" && status !== "done") return false;
    if (numberQuery !== null) return project.id === numberQuery;
    const categoryName = categoryNames[project.category];
    const text = normalize([project.name, project.published?.name ?? "", ...(project.related ?? []).map(site => site.name), project.description, ...project.features, project.slug, categoryName, project.type, project.id, String(project.id).padStart(2, "0")].join(" "));
    return words.every(word => text.includes(word));
  });
}
