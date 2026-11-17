"use client";

import { ChevronRight, Plus, SearchX } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { Fragment, useEffect, useRef, useState, type ReactNode } from "react";

import FoodCardFacts from "@/components/food-card/FoodCardFacts";
import FoodCardFooter, { FoodCardReactions } from "@/components/food-card/FoodCardFooter";
import FoodImagePlaceholder from "@/components/FoodImagePlaceholder";
import Section from "@/components/status/Section";
import { Button } from "@/components/ui/button";
import type { Combos } from "@/domain/combo/types";
import { capImageDensity } from "@/lib/image-sizes";
import { cn } from "@/lib/utils";

type ComboItem = NonNullable<Combos["items"]>[number];

function formatAge(value: Date | string | null | undefined): string {
  if (!value) return "날짜 없음";
  const date = value instanceof Date ? value : new Date(value);
  if (Number.isNaN(date.getTime())) return "날짜 없음";
  const days = Math.max(0, Math.floor((Date.now() - date.getTime()) / 86_400_000));
  if (days < 1) return "오늘";
  if (days < 7) return `${days}일 전`;
  if (days < 31) return `${Math.floor(days / 7)}주 전`;
  return `${Math.floor(days / 30)}개월 전`;
}

function itemTitle(item: ComboItem): string {
  return item.type === "recipe" ? item.title || "레시피" : item.productName || "상품";
}

function itemImage(item: ComboItem): string | null {
  return item.image ?? null;
}

// 조합이 무엇으로 이루어졌는지 항목 이름을 + 로 잇는다. 사진 위에 작은 원을 겹치는 대신 글자로 보여준다.
function ItemNames({ items }: { items: ComboItem[] }) {
  return (
    <>
      {items.map((item, index) => (
        <Fragment key={`${item.type}-${index}`}>
          {index > 0 ? (
            <>
              <span className="mx-1 font-semibold text-[#34783f]" aria-hidden="true">
                +
              </span>
              <span className="sr-only">, </span>
            </>
          ) : null}
          {itemTitle(item)}
        </Fragment>
      ))}
    </>
  );
}

type PreviewHandlers = Pick<
  React.ComponentProps<typeof Link>,
  "onMouseEnter" | "onMouseLeave" | "onFocus"
>;

// 카드를 누르면 상세 화면으로 가고, 올려 두거나 키보드로 고르면 옆 미리보기가 바뀐다.
// 목록 카드와 미리보기는 보여주기만 한다. 좋아요·저장은 상세 화면에서 누른다.
function ComboGridCard({
  combo,
  isActive,
  preload,
  previewHandlers,
}: {
  combo: Combos;
  isActive: boolean;
  // 첫 화면에 바로 보이는 카드만 이미지를 HTML과 함께 미리 받는다. 나머지는 지연 로딩한다.
  preload: boolean;
  previewHandlers: PreviewHandlers;
}) {
  const writerName = combo.writerName ?? "무명 셰프";
  const items = combo.items ?? [];

  return (
    <article className="group @container">
      <Link
        href={`/combos/${combo.id}`}
        prefetch={false}
        {...previewHandlers}
        className="block rounded-lg outline-none focus-visible:ring-2 focus-visible:ring-[#34783f] focus-visible:ring-offset-4"
      >
        <div
          className={cn(
            "relative aspect-[4/3] overflow-hidden rounded-lg bg-[#f3efe8] transition-shadow",
            // 미리보기는 넓은 화면에서만 카드 옆에 보이므로 선택 표시도 그때만 둔다.
            isActive && "lg:ring-2 lg:ring-[#34783f] lg:ring-offset-2"
          )}
        >
          {combo.image ? (
            <Image
              src={combo.image}
              alt={combo.title || "레시피 조합 이미지"}
              fill
              sizes={capImageDensity("(max-width: 1024px) 50vw, 300px")}
              preload={preload}
              className="object-cover transition duration-500 ease-out group-hover:scale-[1.03]"
            />
          ) : (
            <FoodImagePlaceholder />
          )}
        </div>

        <div className="mt-3 px-0.5">
          <FoodCardFacts
            lead={
              items.length ? (
                <span className="font-semibold text-[#34783f]">{items.length}가지 조합</span>
              ) : null
            }
            timeMinutes={combo.timeMinutes}
            difficulty={combo.difficulty}
          />
          <h2 className="mt-1 line-clamp-1 text-[15px] font-semibold tracking-tight text-zinc-900 transition-colors group-hover:text-[#34783f] sm:text-base">
            {combo.title}
          </h2>
          <p className="mt-0.5 line-clamp-1 text-xs leading-5 text-zinc-500 sm:text-sm sm:leading-6">
            {items.length ? <ItemNames items={items} /> : combo.summary || "구성 항목이 없습니다."}
          </p>

          <FoodCardFooter
            className="mt-3"
            writerName={writerName}
            dateLabel={formatAge(combo.createdAt)}
            likeCount={combo.likeCount}
            liked={combo.liked}
            bookmarkCount={combo.bookmarkCount}
            bookmarked={combo.bookmarked}
            viewCount={combo.viewCount}
          />
        </div>
      </Link>
    </article>
  );
}

function ComboPreviewPanel({ combo }: { combo: Combos | null }) {
  if (!combo) {
    return (
      <aside className="hidden h-full items-center justify-center rounded-xl border border-dashed border-zinc-200 p-8 text-center text-sm text-zinc-500 lg:flex">
        조합을 선택하면 상세 미리보기가 표시됩니다.
      </aside>
    );
  }

  const writerName = combo.writerName ?? "무명 셰프";
  const activeItems = combo.items ?? [];
  const tags = combo.tags?.length ? combo.tags.slice(0, 6) : ["조합"];

  // 좁은 화면에서는 목록 맨 아래로 밀려 카드와 함께 볼 수 없으므로 숨긴다. 카드를 누르면 상세로 간다.
  return (
    <aside className="hidden flex-col overflow-hidden rounded-xl border border-zinc-200 bg-white lg:sticky lg:top-[92px] lg:flex">
      <div className="relative aspect-[16/10] overflow-hidden bg-[#f3efe8]">
        {combo.image ? (
          <Image
            src={combo.image}
            alt={combo.title || "레시피 조합 미리보기 이미지"}
            fill
            sizes={capImageDensity("(max-width: 1024px) 100vw, 380px")}
            className="object-cover"
          />
        ) : (
          <FoodImagePlaceholder />
        )}
      </div>

      <div className="flex flex-1 flex-col p-5">
        <FoodCardFacts
          lead={
            activeItems.length ? (
              <span className="font-semibold text-[#34783f]">{activeItems.length}가지 조합</span>
            ) : null
          }
          timeMinutes={combo.timeMinutes}
          difficulty={combo.difficulty}
        />
        <h2 className="mt-1.5 line-clamp-2 text-xl font-bold leading-snug tracking-tight text-zinc-900">
          {combo.title}
        </h2>
        <p className="mt-1.5 text-xs text-zinc-400">
          <span className="font-medium text-zinc-600">{writerName}</span>
          <span aria-hidden="true"> · </span>
          {formatAge(combo.createdAt)}
        </p>
        {combo.summary ? (
          <p className="mt-3 line-clamp-2 text-sm leading-6 text-zinc-600">{combo.summary}</p>
        ) : null}

        <FoodCardReactions
          className="mt-4 text-xs text-zinc-500"
          likeCount={combo.likeCount}
          liked={combo.liked}
          bookmarkCount={combo.bookmarkCount}
          bookmarked={combo.bookmarked}
          viewCount={combo.viewCount}
        />

        <ul className="mt-4 flex flex-wrap gap-1.5">
          {tags.map((tag) => (
            <li key={tag}>
              <Link
                href={`/combos?search=${encodeURIComponent(tag)}&searchField=tag_title`}
                className="inline-block rounded-md bg-zinc-100 px-2 py-1 text-xs font-medium text-zinc-600 transition-colors hover:bg-[#34783f]/10 hover:text-[#34783f]"
              >
                #{tag}
              </Link>
            </li>
          ))}
        </ul>

        <section className="mt-5 min-h-0 border-t border-zinc-100 pt-4">
          <h3 className="text-sm font-semibold text-zinc-900">
            구성 <span className="ml-0.5 text-zinc-400">{activeItems.length}</span>
          </h3>
          {activeItems.length ? (
            <ol className="mt-3 max-h-[208px] space-y-3 overflow-y-auto overscroll-contain pr-1">
              {activeItems.map((item, index) => {
                const title = itemTitle(item);
                const image = itemImage(item);
                // 레시피 항목은 상세 화면처럼 해당 레시피로 이동한다. 상품은 이동할 곳이 없다.
                const href =
                  item.type === "recipe" && item.recipeid ? `/recipes/${item.recipeid}` : null;
                const content = (
                  <>
                    <div className="relative h-11 w-11 shrink-0 overflow-hidden rounded-md bg-[#f7f4ef]">
                      {image ? (
                        <Image src={image} alt="" fill sizes="44px" className="object-cover" />
                      ) : (
                        <FoodImagePlaceholder size="sm" />
                      )}
                    </div>
                    <div className="min-w-0 flex-1">
                      <p className="line-clamp-1 text-sm font-medium text-zinc-900">{title}</p>
                      <p className="line-clamp-1 text-xs text-zinc-500">
                        {item.summary || (item.type === "recipe" ? "레시피" : "상품")}
                      </p>
                    </div>
                    {href ? (
                      <ChevronRight className="h-4 w-4 shrink-0 text-zinc-300" aria-hidden="true" />
                    ) : null}
                  </>
                );
                const rowClassName = "flex items-center gap-3 rounded-lg p-1";
                return (
                  <li key={`${item.type}-${index}`} className="relative">
                    {/* 항목 사이를 + 로 이어 "합쳐서 한 끼"라는 조합의 뜻을 보여준다. */}
                    {index > 0 ? (
                      <span
                        className="absolute -top-[15px] left-[16px] z-10 grid h-5 w-5 place-items-center rounded-full bg-white text-[#34783f] ring-1 ring-zinc-200"
                        aria-hidden="true"
                      >
                        <Plus className="h-3 w-3" strokeWidth={2.5} />
                      </span>
                    ) : null}
                    {href ? (
                      <Link href={href} className={cn(rowClassName, "transition hover:bg-zinc-50")}>
                        {content}
                      </Link>
                    ) : (
                      <div className={rowClassName}>{content}</div>
                    )}
                  </li>
                );
              })}
            </ol>
          ) : (
            <p className="mt-3 rounded-lg bg-zinc-50 p-4 text-sm text-zinc-500">
              구성 항목이 없습니다.
            </p>
          )}
        </section>

        <Button
          asChild
          className="mt-5 h-11 w-full rounded-lg bg-[#34783f] font-semibold text-white hover:bg-[#2f6f39]"
        >
          <Link href={`/combos/${combo.id}`}>상세보기</Link>
        </Button>
      </div>
    </aside>
  );
}

type CombosBrowserProps = {
  combos: Combos[];
  failed: boolean;
  outOfRange: boolean;
  // 조건이 바뀌면 목록 영역의 렌더링 오류 상태를 풀어 준다.
  resetKeys: readonly (string | number | boolean | null | undefined)[];
  pagination?: ReactNode;
};

// 목록은 서버가 조회해 넘겨준다. 여기서는 카드에 올려 둔 조합을 옆 미리보기에 보여주는 일만 한다.
export default function CombosBrowser({
  combos,
  failed,
  outOfRange,
  resetKeys,
  pagination,
}: CombosBrowserProps) {
  const [activeComboId, setActiveComboId] = useState<string | null>(null);
  const previewTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  useEffect(() => () => clearPreviewTimer(), []);

  function clearPreviewTimer() {
    if (previewTimer.current) clearTimeout(previewTimer.current);
    previewTimer.current = null;
  }

  // 마우스로 카드를 스쳐 미리보기 패널로 갈 때 지나친 카드로 바뀌지 않게, 잠시 머문 카드만 보여준다.
  // 키보드 포커스는 바로 바꾼다.
  function previewHandlers(comboId: string): PreviewHandlers {
    return {
      onMouseEnter: () => {
        clearPreviewTimer();
        previewTimer.current = setTimeout(() => setActiveComboId(comboId), 150);
      },
      onMouseLeave: clearPreviewTimer,
      onFocus: () => {
        clearPreviewTimer();
        setActiveComboId(comboId);
      },
    };
  }

  // 고른 조합이 지금 목록에 없으면(페이지·조건이 바뀐 직후) 첫 조합을 보여준다.
  const activeCombo = combos.find((combo) => combo.id === activeComboId) ?? combos[0] ?? null;
  const showPreview = !failed && !outOfRange && activeCombo !== null;
  // 사진이 있는 첫 카드만 미리 받는다. 더 받으면 사진끼리 회선을 나눠 첫 사진이 늦어진다.
  const preloadIndex = combos.findIndex((combo) => combo.image);

  return (
    <div
      className={
        showPreview ? "grid items-start gap-8 lg:grid-cols-[minmax(0,1fr)_380px]" : "grid gap-8"
      }
    >
      <section className="flex flex-col gap-12">
        <Section
          name="combos.list"
          failed={failed}
          outOfRange={outOfRange}
          title="조합 목록을 표시하지 못했습니다."
          resetKeys={resetKeys}
        >
          {/* 서버에서 넘어온 pagination과 한 배열로 묶이지 않게 하나로 감싼다(key 경고 방지). */}
          <>
            {combos.length ? (
              <div className="grid grid-cols-2 gap-x-3 gap-y-7 sm:gap-x-5 sm:gap-y-10 xl:grid-cols-3">
                {combos.map((combo, index) => (
                  <ComboGridCard
                    key={combo.id}
                    combo={combo}
                    isActive={combo.id === activeCombo?.id}
                    preload={index === preloadIndex}
                    previewHandlers={previewHandlers(combo.id)}
                  />
                ))}
              </div>
            ) : (
              <div className="flex flex-col items-center rounded-2xl bg-[#fbfaf7] px-6 py-20 text-center">
                <span className="grid h-12 w-12 place-items-center rounded-full bg-white text-[#7c9a80] ring-1 ring-zinc-200">
                  <SearchX className="h-5 w-5" aria-hidden="true" />
                </span>
                <p className="mt-4 text-sm font-semibold text-zinc-800">
                  조건에 맞는 조합이 없습니다.
                </p>
                <p className="mt-1.5 text-sm text-zinc-500">
                  검색어를 바꾸거나 새 조합을 만들어보세요.
                </p>
              </div>
            )}

            {pagination}
          </>
        </Section>
      </section>

      {showPreview ? (
        <Section
          name="combos.preview"
          title="조합 미리보기를 표시하지 못했습니다."
          resetKeys={[activeCombo.id]}
        >
          <ComboPreviewPanel combo={activeCombo} />
        </Section>
      ) : null}
    </div>
  );
}
