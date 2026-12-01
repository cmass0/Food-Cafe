import type { ComboSearchField, ComboSort } from "./types";

export const DEFAULT_COMBO_LIST_LIMIT = 9;

// 조합 목록 주소(?page=&limit=&sort=&search=&searchField=)의 조회 조건을 해석한다.
// 잘못된 값은 오류로 돌려주지 않고 "지정 안 함"(undefined)으로 바꿔, 부른 쪽의 기본값을 쓰게 한다.
// 페이지 크기 상한은 목록 서비스가 적용한다.
export function parseComboListNumber(value: string | null | undefined): number | undefined {
  if (value == null || value.trim() === "") return undefined;
  const parsed = Number(value);
  return Number.isInteger(parsed) && parsed > 0 ? parsed : undefined;
}

export function parseComboSort(value: string | null | undefined): ComboSort | undefined {
  return value === "recent" || value === "like" || value === "view" ? value : undefined;
}

export function parseComboSearchField(
  value: string | null | undefined
): ComboSearchField | undefined {
  return value === "tag" || value === "title" || value === "tag_title" || value === "writer"
    ? value
    : undefined;
}

export type ComboListQuery = {
  sort: ComboSort;
  search?: string;
  searchField: ComboSearchField;
  limit: number;
};

// 목록 주소에 남길 조회 조건을 만든다. 기본값(최신순, 기본 페이지 크기)은 주소에 쓰지 않고,
// 검색 대상은 검색어가 있을 때만 쓴다. page는 넣지 않는다: 정렬·검색을 바꾸면 1페이지로 돌아가고,
// 페이지 이동 링크는 page를 따로 붙인다.
export function toComboListQuery(input: ComboListQuery): Record<string, string> {
  const query: Record<string, string> = {};
  const search = input.search?.trim();
  if (search) {
    query.search = search;
    query.searchField = input.searchField;
  }
  if (input.sort !== "recent") query.sort = input.sort;
  if (input.limit !== DEFAULT_COMBO_LIST_LIMIT) query.limit = String(input.limit);
  return query;
}
