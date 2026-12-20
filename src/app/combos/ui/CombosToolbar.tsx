"use client";

import { Search } from "lucide-react";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { toComboListQuery, type ComboListQuery } from "@/domain/combo/list-params";
import type { ComboSearchField, ComboSort } from "@/domain/combo/types";

const SORT_OPTIONS: { value: ComboSort; label: string }[] = [
  { value: "recent", label: "최신" },
  { value: "like", label: "좋아요" },
  { value: "view", label: "조회" },
];

const SEARCH_FIELD_OPTIONS: { value: ComboSearchField; label: string }[] = [
  { value: "title", label: "제목" },
  { value: "tag", label: "태그" },
  { value: "tag_title", label: "태그 + 제목" },
  { value: "writer", label: "작성자" },
];

type CombosToolbarProps = {
  sort: ComboSort;
  searchQuery?: string;
  searchField: ComboSearchField;
  limit: number;
  // 목록을 불러오지 못하면 개수를 보여주지 않는다.
  total?: number;
};

// 목록 조건은 모두 주소에 담는다. 주소가 바뀌면 서버가 그 조건으로 목록을 다시 그린다.
// 정렬·검색 조건을 바꾸면 결과 범위가 달라지므로 page는 1로 돌아간다.
function buildCombosHref(query: ComboListQuery): string {
  const params = new URLSearchParams(toComboListQuery(query));
  return params.size ? `/combos?${params.toString()}` : "/combos";
}

export default function CombosToolbar({
  sort,
  searchQuery,
  searchField: currentSearchField,
  limit,
  total,
}: CombosToolbarProps) {
  const router = useRouter();
  const [searchText, setSearchText] = useState(searchQuery ?? "");
  const [searchField, setSearchField] = useState<ComboSearchField>(currentSearchField);

  useEffect(() => {
    setSearchText(searchQuery ?? "");
    setSearchField(currentSearchField);
  }, [searchQuery, currentSearchField]);

  function handleSortChange(value: string) {
    router.push(
      buildCombosHref({
        sort: value as ComboSort,
        search: searchQuery,
        searchField: currentSearchField,
        limit,
      })
    );
  }

  function handleSearchSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    router.push(buildCombosHref({ sort, search: searchText, searchField, limit }));
  }

  return (
    <div className="mb-8 flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
      <div className="flex items-center justify-between gap-4 md:justify-start">
        {total !== undefined ? (
          <p className="text-sm text-zinc-500">
            총 <strong className="font-bold text-zinc-900">{total.toLocaleString("ko-KR")}</strong>
            개
          </p>
        ) : null}
        <Tabs value={sort} onValueChange={handleSortChange}>
          <TabsList className="h-12 rounded-full sm:h-10 bg-zinc-100 p-1">
            {SORT_OPTIONS.map((option) => (
              <TabsTrigger
                key={option.value}
                value={option.value}
                className="h-10 rounded-full px-4 text-sm font-semibold sm:h-8 text-zinc-600 hover:text-zinc-800 data-[state=active]:bg-white data-[state=active]:text-zinc-900 data-[state=active]:shadow-sm"
              >
                {option.label}
              </TabsTrigger>
            ))}
          </TabsList>
        </Tabs>
      </div>

      <form
        onSubmit={handleSearchSubmit}
        className="flex h-11 w-full items-center overflow-hidden rounded-full border border-zinc-200 bg-white transition focus-within:border-[#438e4d] focus-within:ring-4 focus-within:ring-[#438e4d]/10 md:max-w-[440px]"
      >
        <Select
          value={searchField}
          onValueChange={(value) => setSearchField(value as ComboSearchField)}
        >
          <SelectTrigger
            aria-label="검색 범위"
            className="h-full w-[7.5rem] shrink-0 rounded-none border-0 bg-transparent pl-5 pr-3 text-sm font-semibold text-zinc-700 shadow-none focus:ring-0"
          >
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            {SEARCH_FIELD_OPTIONS.map((option) => (
              <SelectItem key={option.value} value={option.value}>
                {option.label}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
        <span className="h-5 w-px shrink-0 bg-zinc-200" aria-hidden="true" />
        <Input
          value={searchText}
          onChange={(event) => setSearchText(event.target.value)}
          placeholder="조합 검색..."
          aria-label="조합 검색어"
          className="h-full min-w-0 flex-1 rounded-none border-0 bg-transparent px-4 text-sm shadow-none outline-none placeholder:text-zinc-500 focus-visible:ring-0"
        />
        <Button
          type="submit"
          variant="ghost"
          size="icon"
          aria-label="검색"
          className="mr-1 h-10 w-10 shrink-0 sm:h-9 sm:w-9 rounded-full text-zinc-500 hover:bg-zinc-100 hover:text-zinc-900"
        >
          <Search className="h-[18px] w-[18px]" />
        </Button>
      </form>
    </div>
  );
}
