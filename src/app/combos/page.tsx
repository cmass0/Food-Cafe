import ListPageHeader from "@/components/ListPageHeader";
import { PaginationComponent } from "@/components/Pagination";
import {
  DEFAULT_COMBO_LIST_LIMIT,
  parseComboListNumber,
  parseComboSearchField,
  parseComboSort,
  toComboListQuery,
} from "@/domain/combo/list-params";
import * as comboService from "@/domain/combo/service";
import type { ComboListResult } from "@/domain/combo/types";
import { loadSection } from "@/lib/errors/section";
import { getServerSupabase } from "@/lib/supabase/server";

import CombosBrowser from "./ui/CombosBrowser";
import CombosToolbar from "./ui/CombosToolbar";
import CreateComboButton from "./ui/CreateComboButton";

type SearchParamValue = string | string[] | undefined;

type CombosPageProps = {
  searchParams?: Promise<{
    page?: SearchParamValue;
    limit?: SearchParamValue;
    search?: SearchParamValue;
    searchField?: SearchParamValue;
    sort?: SearchParamValue;
  }>;
};

function firstValue(value: SearchParamValue): string | undefined {
  return Array.isArray(value) ? value[0] : value;
}

// 목록은 서버에서 조회해 HTML에 담아 보낸다. 브라우저가 JS를 실행한 뒤에야 목록을 요청하면
// 그만큼 카드와 사진이 늦게 뜬다. 정렬·검색·페이지 조건은 모두 주소로 받는다.
export default async function CombosPage(props: CombosPageProps) {
  const searchParams = await props.searchParams;
  const page = parseComboListNumber(firstValue(searchParams?.page)) ?? 1;
  const limit = parseComboListNumber(firstValue(searchParams?.limit)) ?? DEFAULT_COMBO_LIST_LIMIT;
  const searchQuery = firstValue(searchParams?.search)?.trim() || undefined;
  const searchField = parseComboSearchField(firstValue(searchParams?.searchField)) ?? "title";
  const sort = parseComboSort(firstValue(searchParams?.sort)) ?? "recent";

  const supabase = await getServerSupabase();
  const emptyList: ComboListResult = {
    items: [],
    total: 0,
    limit,
    offset: (page - 1) * limit,
    hasMore: false,
  };
  const listResult = await loadSection(
    "combos.list",
    () =>
      comboService.listCombos(supabase, {
        page,
        limit,
        sort,
        ...(searchQuery ? { search: searchQuery, searchField } : {}),
      }),
    emptyList
  );
  // 서비스가 상한을 적용한 실제 페이지 크기로 페이지 번호를 계산한다.
  const { items, total, limit: pageSize } = listResult.data;
  const showTotal = !listResult.error && !listResult.outOfRange;

  const paginationQuery = toComboListQuery({
    sort,
    search: searchQuery,
    searchField,
    limit: pageSize,
  });

  return (
    <main className="min-h-screen bg-white text-zinc-950">
      <ListPageHeader
        title="레시피 조합"
        description="여러 레시피를 하나로 조합해보세요."
        action={<CreateComboButton />}
      />

      <div className="mx-auto w-full max-w-7xl px-5 py-8 lg:px-8">
        <CombosToolbar
          sort={sort}
          searchQuery={searchQuery}
          searchField={searchField}
          limit={pageSize}
          total={showTotal ? total : undefined}
        />

        <CombosBrowser
          combos={items}
          failed={listResult.error}
          outOfRange={listResult.outOfRange}
          resetKeys={[page, limit, searchQuery, searchField, sort]}
          pagination={
            total > 0 ? (
              <div className="flex justify-center">
                <PaginationComponent
                  basePath="/combos"
                  page={page}
                  pageItemSize={pageSize}
                  total={total}
                  query={paginationQuery}
                />
              </div>
            ) : null
          }
        />
      </div>
    </main>
  );
}
