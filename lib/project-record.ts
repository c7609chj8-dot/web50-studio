import type { Status } from "./projects";

export type RecordEntry = { status: Status; repo: string; demo: string; memo: string };
export const memoLimit = 2000;
export const urlLimit = 2048;
export type RecordErrors = Partial<Record<keyof RecordEntry, string>>;
const statuses: readonly Status[] = ["planned", "building", "review", "done"];

export function parseProjectUrl(value: string, kind: "repo" | "demo") {
  if (typeof value !== "string") return { href: null, error: "주소를 문자로 입력해 주세요." };
  const trimmed = value.trim();
  if (!trimmed) return { href: null, error: null };
  if (value.length > urlLimit) return { href: null, error: `주소는 ${urlLimit}자 이내로 입력해 주세요.` };
  if (/[\u0000-\u0020\u007f]/.test(trimmed)) return { href: null, error: "주소 안의 공백이나 줄바꿈을 제거해 주세요." };
  if (!/^https?:\/\//i.test(trimmed) || trimmed.includes("\\")) return { href: null, error: "http:// 또는 https://로 시작하는 전체 주소를 입력해 주세요." };
  try {
    const url = new URL(trimmed);
    if (url.protocol !== "https:" && url.protocol !== "http:") return { href: null, error: "http:// 또는 https://로 시작하는 주소를 입력해 주세요." };
    if (url.username || url.password) return { href: null, error: "사용자명·비밀번호가 포함된 주소는 사용할 수 없습니다." };
    if (kind === "repo" && (url.protocol !== "https:" || url.hostname !== "github.com" || url.port || !/^\/[A-Za-z0-9-]+\/[A-Za-z0-9_.-]+\/?$/.test(url.pathname))) {
      return { href: null, error: "https://github.com/사용자명/저장소 형식의 주소를 입력해 주세요." };
    }
    return { href: url.href, error: null };
  } catch {
    return { href: null, error: "https://를 포함한 올바른 전체 주소를 입력해 주세요." };
  }
}

export function validateProjectRecord(record: RecordEntry): RecordErrors {
  const errors: RecordErrors = {};
  if (!statuses.includes(record.status)) errors.status = "진행 상태를 선택해 주세요.";
  const repo = parseProjectUrl(record.repo, "repo");
  const demo = parseProjectUrl(record.demo, "demo");
  if (repo.error) errors.repo = repo.error;
  if (demo.error) errors.demo = demo.error;
  if (typeof record.memo !== "string" || record.memo.length > memoLimit) errors.memo = `메모는 ${memoLimit}자 이내로 입력해 주세요.`;
  return errors;
}

export function prepareProjectRecord(record: RecordEntry) {
  const errors = validateProjectRecord(record);
  if (Object.keys(errors).length) return { value: null, errors };
  return {
    value: { ...record, repo: parseProjectUrl(record.repo, "repo").href ?? "", demo: parseProjectUrl(record.demo, "demo").href ?? "" },
    errors,
  };
}
