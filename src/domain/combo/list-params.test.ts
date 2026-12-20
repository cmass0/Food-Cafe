import { describe, expect, test } from "vitest";

import {
  DEFAULT_COMBO_LIST_LIMIT,
  parseComboListNumber,
  parseComboSearchField,
  parseComboSort,
  toComboListQuery,
} from "./list-params";

const DEFAULTS = {
  sort: "recent",
  searchField: "title",
  limit: DEFAULT_COMBO_LIST_LIMIT,
} as const;

describe("parseComboListNumber", () => {
  test.each([undefined, null, "", "   ", "abc", "NaN", "Infinity", "0", "-1", "1.5"])(
    "페이지 번호나 목록 크기 %j는 미지정으로 처리한다",
    (value) => {
      expect(parseComboListNumber(value)).toBeUndefined();
    }
  );

  test.each([
    ["1", 1],
    [" 12 ", 12],
  ] as const)("양의 정수 %s를 숫자로 변환한다", (value, expected) => {
    expect(parseComboListNumber(value)).toBe(expected);
  });
});

describe("parseComboSort", () => {
  test.each(["recent", "like", "view"])("정렬 기준 %s를 허용한다", (value) => {
    expect(parseComboSort(value)).toBe(value);
  });

  test.each([undefined, null, "", " ", "LIKE", "popular"])(
    "지원하지 않는 정렬 기준 %j는 미지정으로 처리한다",
    (value) => {
      expect(parseComboSort(value)).toBeUndefined();
    }
  );
});

describe("parseComboSearchField", () => {
  test.each(["tag", "title", "tag_title", "writer"])("검색 대상 %s를 허용한다", (value) => {
    expect(parseComboSearchField(value)).toBe(value);
  });

  test.each([undefined, null, "", " ", "TITLE", "content"])(
    "지원하지 않는 검색 대상 %j는 미지정으로 처리한다",
    (value) => {
      expect(parseComboSearchField(value)).toBeUndefined();
    }
  );
});

describe("toComboListQuery", () => {
  test.each([undefined, "", "   "])(
    "검색어가 %j이면 검색 대상과 기본 정렬 및 기본 크기를 생략한다",
    (search) => {
      expect(toComboListQuery({ ...DEFAULTS, search, searchField: "tag" })).toStrictEqual({});
    }
  );

  test("조건 변경 시 이전 페이지를 제외하고 검색어와 검색 대상, 정렬, 목록 크기를 유지한다", () => {
    const filters = {
      page: 4,
      search: "  김치 볶음  ",
      searchField: "tag_title",
      sort: "like",
      limit: 12,
    } as const;

    expect(toComboListQuery(filters)).toStrictEqual({
      search: "김치 볶음",
      searchField: "tag_title",
      sort: "like",
      limit: "12",
    });
  });
});
