import { ExternalLink } from "lucide-react";

import type { RecipeIngredient } from "@/domain/recipe/types";

type Props = {
  ingredients: RecipeIngredient[] | null | undefined;
};

const COUPANG_SEARCH_BASE_URL = "https://www.coupang.com/np/search?q=";

function buildCoupangSearchUrl(keyword: string): string {
  return `${COUPANG_SEARCH_BASE_URL}${encodeURIComponent(keyword.trim())}`;
}

// 단위 "custom"은 작성자가 직접 적은 단위(unitCustom)로 바꿔 보여 준다. (domain/recipe/ingredient-unit.ts)
function ingredientQuantity(item: RecipeIngredient): string {
  const unitText = item.unit === "custom" ? item.unitCustom : item.unit;
  const amount = item.amount?.trim() ?? "";
  const unit = unitText?.trim() ?? "";
  if (!amount) return unit;
  // 숫자 바로 뒤의 짧은 단위(g, 개, 큰술)는 붙이고, 직접 적은 긴 단위는 띄운다.
  return unit.length > 3 ? `${amount} ${unit}` : `${amount}${unit}`;
}

// 요리하면서 하나씩 체크하는 재료 목록. 체크 상태는 화면에만 두고 저장하지 않는다.
export default function RecipeIngredientsPanel({ ingredients }: Props) {
  const items = ingredients ?? [];
  if (items.length === 0) {
    return (
      <div className="rounded-lg border border-dashed border-zinc-200 bg-zinc-50 px-5 py-8 text-center text-sm font-medium text-zinc-500">
        등록된 재료가 없습니다.
      </div>
    );
  }

  return (
    <ul className="grid grid-cols-1 overflow-hidden rounded-lg border border-zinc-200 bg-white md:grid-cols-2 md:gap-x-8 md:px-4">
      {items.map((item, index) => {
        const ingredientName = item.name?.trim() ?? "";
        const hasName = ingredientName.length > 0;
        const qty = ingredientQuantity(item);
        const checkboxId = `ingredient-${index}`;

        return (
          <li
            key={`${item.name}-${index}`}
            className="flex items-center gap-2 border-b border-zinc-100 px-4 last:border-b-0 md:px-0 md:[&:nth-last-child(2):nth-child(odd)]:border-b-0"
          >
            <label
              htmlFor={checkboxId}
              className="grid min-h-12 min-w-0 flex-1 cursor-pointer grid-cols-[auto_minmax(0,1fr)] items-center gap-x-3 py-2"
            >
              <input
                id={checkboxId}
                type="checkbox"
                className="peer row-span-2 size-5 shrink-0 cursor-pointer rounded accent-primary"
              />
              <span className="wrap-anywhere font-semibold text-zinc-900 peer-checked:text-zinc-500 peer-checked:line-through">
                {ingredientName || "재료"}
              </span>
              {qty ? (
                <span className="col-start-2 wrap-anywhere text-sm tabular-nums text-zinc-600 peer-checked:text-zinc-500">
                  {qty}
                </span>
              ) : null}
            </label>

            {hasName ? (
              <a
                href={buildCoupangSearchUrl(ingredientName)}
                target="_blank"
                rel="noopener noreferrer nofollow sponsored"
                aria-label={`${ingredientName} 쿠팡에서 구매 (새 창)`}
                title="쿠팡에서 검색 (새 창)"
                className="inline-flex h-10 shrink-0 items-center gap-1 rounded-full px-3 text-xs font-semibold text-zinc-500 transition hover:bg-zinc-100 hover:text-zinc-900 sm:h-8"
              >
                구매
                <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
              </a>
            ) : null}
          </li>
        );
      })}
    </ul>
  );
}
