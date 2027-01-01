import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { Article, Category } from "../types";
import silhouetteHeron from "../assets/images/silhouette_heron_1798815767075.jpg";
import silhouetteStag from "../assets/images/silhouette_stag_1798815769421.jpg";
import silhouetteOwl from "../assets/images/silhouette_owl_1798815769530.jpg";
import silhouetteFox from "../assets/images/silhouette_fox_1798815768748.jpg";

const CATEGORY_LABELS: Record<Category, string> = {
  science: "Science",
  tech: "Technology",
  politics: "Society",
  culture: "Culture",
  finance: "Economics",
};

const REVEAL_DELAY_MS = 4500; // 4.5s — fades other tiles & unveils full metadata
const DISSOLVE_DELAY_MS = 10000; // 10s — dissolves into the full article page
const ENTER_ARTICLE_AFTER_DISSOLVE_MS = 650;

type DecorativeKind = "silhouette" | "geometry";

interface DecorativeTile {
  kind: DecorativeKind;
  id: string;
  label: string;
  spanClass: string;
  bgClass: string;
  imageSrc?: string;
  imageClass?: string;
  geoVariant?: "split-circle" | "arches" | "stones";
}

type GridEntry =
  | { type: "article"; id: string; article: Article; isLead: boolean; spanClass: string }
  | { type: "decor"; id: string; tile: DecorativeTile };

const DECOR_TILES: Record<string, DecorativeTile> = {
  owl: {
    kind: "silhouette",
    id: "decor-owl",
    label: "Owl silhouette print",
    spanClass: "col-span-1 row-span-1",
    bgClass: "bg-[#EFEAE0] dark:bg-[#131F33]",
    imageSrc: silhouetteOwl,
    imageClass: "scale-[1.08]",
  },
  geo1: {
    kind: "geometry",
    id: "decor-geo-1",
    label: "Balanced circle geometric study",
    spanClass: "col-span-1 row-span-1",
    bgClass: "bg-[#EAE4D8] dark:bg-[#142238]",
    geoVariant: "split-circle",
  },
  fox: {
    kind: "silhouette",
    id: "decor-fox",
    label: "Fox silhouette print",
    spanClass: "col-span-1 row-span-1",
    bgClass: "bg-[#F3EEE5] dark:bg-[#121D30]",
    imageSrc: silhouetteFox,
    imageClass: "scale-[1.22]",
  },
  geo2: {
    kind: "geometry",
    id: "decor-geo-2",
    label: "Equilibrium arches geometric study",
    spanClass: "col-span-1 row-span-1",
    bgClass: "bg-[#E7E0D3] dark:bg-[#15233A]",
    geoVariant: "arches",
  },
  heron: {
    kind: "silhouette",
    id: "decor-heron",
    label: "Heron silhouette print",
    spanClass: "col-span-1 row-span-2",
    bgClass: "bg-[#ECE7DC] dark:bg-[#111D30]",
    imageSrc: silhouetteHeron,
    imageClass: "scale-[1.06]",
  },
  geo3: {
    kind: "geometry",
    id: "decor-geo-3",
    label: "Stacked stones geometric study",
    spanClass: "col-span-1 row-span-1",
    bgClass: "bg-[#F1ECE2] dark:bg-[#142238]",
    geoVariant: "stones",
  },
  stag: {
    kind: "silhouette",
    id: "decor-stag",
    label: "Stag silhouette print",
    spanClass: "col-span-1 row-span-1",
    bgClass: "bg-[#EFEAE0] dark:bg-[#131F33]",
    imageSrc: silhouetteStag,
    imageClass: "scale-[1.24]",
  },
};

function GeometricArtwork({ variant }: { variant: "split-circle" | "arches" | "stones" }) {
  if (variant === "split-circle") {
    return (
      <svg
        viewBox="0 0 240 240"
        className="w-full h-full dark:opacity-90"
        role="img"
        aria-hidden="true"
      >
        <circle cx="120" cy="112" r="58" className="fill-[#2F5A45] dark:fill-[#6B97D9]" opacity="0.88" />
        <rect x="62" y="112" width="116" height="58" className="fill-[#EAE4D8] dark:fill-[#142238]" />
        <line x1="48" y1="112" x2="192" y2="112" className="stroke-[#1C1917] dark:stroke-[#E2EBF8]" strokeWidth="1.5" />
        <line x1="120" y1="36" x2="120" y2="204" className="stroke-[#1C1917] dark:stroke-[#E2EBF8]" strokeWidth="1.2" opacity="0.7" />
        <circle cx="120" cy="146" r="22" className="fill-[#1C1917] dark:fill-[#DCE7F7]" />
        <circle cx="120" cy="112" r="4" className="fill-[#FAF8F4] dark:fill-[#0C1422]" />
      </svg>
    );
  }

  if (variant === "arches") {
    return (
      <svg
        viewBox="0 0 240 240"
        className="w-full h-full dark:opacity-90"
        role="img"
        aria-hidden="true"
      >
        <path
          d="M 52 192 L 52 116 A 68 68 0 0 1 188 116 L 188 192 Z"
          fill="none"
          className="stroke-[#1C1917] dark:stroke-[#CBD8EC]"
          strokeWidth="1.5"
        />
        <path
          d="M 76 192 L 76 126 A 44 44 0 0 1 164 126 L 164 192 Z"
          className="fill-[#2F5A45] dark:fill-[#8CB5F0]"
          opacity="0.18"
        />
        <path
          d="M 96 192 L 96 138 A 24 24 0 0 1 144 138 L 144 192 Z"
          className="fill-[#1C1917] dark:fill-[#E2EBF8]"
        />
        <circle cx="120" cy="64" r="14" className="fill-[#9A5B2F] dark:fill-[#DCE7F7]" opacity="0.85" />
        <line x1="36" y1="192" x2="204" y2="192" className="stroke-[#1C1917] dark:stroke-[#CBD8EC]" strokeWidth="1.2" opacity="0.55" />
      </svg>
    );
  }

  return (
    <svg
      viewBox="0 0 240 240"
      className="w-full h-full dark:opacity-90"
      role="img"
      aria-hidden="true"
    >
      <ellipse cx="120" cy="166" rx="64" ry="20" className="fill-[#1C1917] dark:fill-[#DCE7F7]" />
      <ellipse cx="120" cy="126" rx="44" ry="15" className="fill-[#7D7568] dark:fill-[#6B82A8]" opacity="0.85" />
      <ellipse cx="120" cy="92" rx="28" ry="12" className="fill-[#2F5A45] dark:fill-[#8CB5F0]" />
      <circle cx="120" cy="64" r="9" className="fill-[#9A5B2F] dark:fill-[#EDF2F8]" opacity="0.88" />
      <line x1="120" y1="36" x2="120" y2="204" className="stroke-[#1C1917] dark:stroke-[#CBD8EC]" strokeWidth="0.75" opacity="0.22" />
    </svg>
  );
}

interface MasonryGalleryProps {
  articles: Article[];
  showDecor: boolean;
  onSelectArticle: (article: Article) => void;
  onFocusStageChange?: (isDimmed: boolean) => void;
}

export default function MasonryGallery({
  articles,
  showDecor,
  onSelectArticle,
  onFocusStageChange,
}: MasonryGalleryProps) {
  const [focusedId, setFocusedId] = useState<string | null>(null);
  const [stage, setStage] = useState<"idle" | "arming" | "revealed" | "dissolving">("idle");
  const [imgErrors, setImgErrors] = useState<Record<string, boolean>>({});
  const [holdElapsedMs, setHoldElapsedMs] = useState(0);

  const revealTimerRef = useRef<number | null>(null);
  const dissolveTimerRef = useRef<number | null>(null);
  const enterTimerRef = useRef<number | null>(null);
  const progressRafRef = useRef<number | null>(null);
  const holdStartAtRef = useRef<number>(0);
  const pointerStartRef = useRef<{ x: number; y: number } | null>(null);
  const activePointerTypeRef = useRef<string>("mouse");
  const suppressNextClickRef = useRef<boolean>(false);

  const clearTimers = useCallback(() => {
    if (revealTimerRef.current !== null) {
      window.clearTimeout(revealTimerRef.current);
      revealTimerRef.current = null;
    }
    if (dissolveTimerRef.current !== null) {
      window.clearTimeout(dissolveTimerRef.current);
      dissolveTimerRef.current = null;
    }
    if (enterTimerRef.current !== null) {
      window.clearTimeout(enterTimerRef.current);
      enterTimerRef.current = null;
    }
    if (progressRafRef.current !== null) {
      window.cancelAnimationFrame(progressRafRef.current);
      progressRafRef.current = null;
    }
  }, []);

  const resetFocus = useCallback(() => {
    clearTimers();
    setStage("idle");
    setFocusedId(null);
    setHoldElapsedMs(0);
    pointerStartRef.current = null;
    onFocusStageChange?.(false);
  }, [clearTimers, onFocusStageChange]);

  const startHold = useCallback(
    (article: Article, pointerType: string) => {
      clearTimers();
      activePointerTypeRef.current = pointerType;
      holdStartAtRef.current = performance.now();
      setFocusedId(article.id);
      setStage("arming");
      setHoldElapsedMs(0);
      onFocusStageChange?.(false);

      const tick = (now: number) => {
        const elapsed = Math.min(DISSOLVE_DELAY_MS, now - holdStartAtRef.current);
        setHoldElapsedMs(elapsed);
        if (elapsed < DISSOLVE_DELAY_MS) {
          progressRafRef.current = window.requestAnimationFrame(tick);
        }
      };
      progressRafRef.current = window.requestAnimationFrame(tick);

      revealTimerRef.current = window.setTimeout(() => {
        setStage("revealed");
        onFocusStageChange?.(true);
      }, REVEAL_DELAY_MS);

      dissolveTimerRef.current = window.setTimeout(() => {
        setStage("dissolving");
        onFocusStageChange?.(true);
        enterTimerRef.current = window.setTimeout(() => {
          onSelectArticle(article);
          resetFocus();
        }, ENTER_ARTICLE_AFTER_DISSOLVE_MS);
      }, DISSOLVE_DELAY_MS);
    },
    [clearTimers, onFocusStageChange, onSelectArticle, resetFocus]
  );

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape" && focusedId) {
        resetFocus();
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => {
      window.removeEventListener("keydown", onKeyDown);
      clearTimers();
      onFocusStageChange?.(false);
    };
  }, [clearTimers, focusedId, onFocusStageChange, resetFocus]);

  // Curated Pinterest-style editorial wall:
  // Mobile (2 cols × 10 rows = 20 cells, 0 gaps)
  // Tablet (3 cols × 7 rows = 21 cells, 0 gaps)
  // Desktop (4 cols × 5 rows = 20 cells, 0 gaps)
  const entries = useMemo<GridEntry[]>(() => {
    if (!showDecor || articles.length < 2) {
      return articles.map((article, idx) => ({
        type: "article",
        id: article.id,
        article,
        isLead: idx === 0,
        spanClass:
          idx === 0
            ? "col-span-2 row-span-2"
            : idx % 3 === 1
            ? "col-span-2 row-span-1"
            : "col-span-1 row-span-2",
      }));
    }

    const items: GridEntry[] = [];
    const pushArticle = (idx: number, spanClass: string, isLead = false) => {
      const art = articles[idx];
      if (!art) return;
      items.push({
        type: "article",
        id: art.id,
        article: art,
        isLead,
        spanClass,
      });
    };
    const pushDecor = (key: keyof typeof DECOR_TILES) => {
      const tile = DECOR_TILES[key];
      items.push({ type: "decor", id: tile.id, tile });
    };

    pushArticle(0, "col-span-2 row-span-2", true);
    pushDecor("owl");
    pushArticle(1, "col-span-1 row-span-2");
    pushDecor("geo1");
    pushArticle(2, "col-span-2 row-span-1");
    pushDecor("fox");
    pushDecor("geo2");
    pushDecor("heron");
    pushArticle(3, "col-span-1 row-span-2 lg:col-span-2 lg:row-span-1");
    pushArticle(4, "col-span-2 row-span-1 md:col-span-3 md:row-span-1 lg:col-span-1 lg:row-span-2");
    pushDecor("geo3");
    pushDecor("stag");

    // Any additional articles published later flow organically into the grid
    for (let i = 5; i < articles.length; i++) {
      const mod = (i - 5) % 3;
      const span =
        mod === 0
          ? "col-span-2 row-span-1"
          : mod === 1
          ? "col-span-1 row-span-2"
          : "col-span-1 row-span-1";
      pushArticle(i, span);
    }

    return items;
  }, [articles, showDecor]);

  const focusedArticle = useMemo(
    () => (focusedId ? articles.find((a) => a.id === focusedId) || null : null),
    [articles, focusedId]
  );

  const isAnyFocused = Boolean(focusedId && (stage === "revealed" || stage === "dissolving"));
  const holdProgress = Math.min(1, holdElapsedMs / DISSOLVE_DELAY_MS);
  const secondsLeft = Math.max(0, Math.ceil((DISSOLVE_DELAY_MS - holdElapsedMs) / 1000));

  return (
    <div className="relative w-full">
      {/* Editorial Masonry Wall */}
      <div
        id="editorial-masonry-grid"
        className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 grid-flow-dense auto-rows-[138px] sm:auto-rows-[168px] lg:auto-rows-[188px] gap-3 sm:gap-4 lg:gap-5"
      >
        {entries.map((entry) => {
          if (entry.type === "decor") {
            const { tile } = entry;
            return (
              <div
                key={tile.id}
                aria-hidden="true"
                className={`${tile.spanClass} ${tile.bgClass} rounded-xl overflow-hidden select-none flex items-center justify-center p-4 sm:p-5 transition-[opacity,filter,transform,background-color,border-color] duration-700 ease-out border border-[#E4DDD0]/70 dark:border-[#22324A] ${
                  isAnyFocused ? "opacity-[0.06] blur-[2px] scale-[0.98]" : "opacity-100"
                }`}
              >
                {tile.kind === "silhouette" && tile.imageSrc ? (
                  <img
                    src={tile.imageSrc}
                    alt={tile.label}
                    draggable={false}
                    className={`w-full h-full object-contain mix-blend-multiply contrast-[1.15] brightness-[1.06] dark:invert dark:mix-blend-screen dark:opacity-90 pointer-events-none ${
                      tile.imageClass || ""
                    }`}
                  />
                ) : tile.geoVariant ? (
                  <GeometricArtwork variant={tile.geoVariant} />
                ) : null}
              </div>
            );
          }

          const { article, isLead, spanClass } = entry;
          const isThisFocused = focusedId === article.id;
          const isThisArming = isThisFocused && stage === "arming";
          const isThisRevealed = isThisFocused && stage === "revealed";
          const isThisDissolving = isThisFocused && stage === "dissolving";
          const isDimmed = isAnyFocused && !isThisFocused;
          const hasImgError = Boolean(imgErrors[article.id]);

          return (
            <article
              key={article.id}
              id={`masonry-article-${article.id}`}
              role="button"
              tabIndex={0}
              aria-label={`Read essay: ${article.title}`}
              onPointerEnter={(e) => {
                if (e.pointerType === "mouse" && stage !== "dissolving") {
                  startHold(article, "mouse");
                }
              }}
              onPointerLeave={(e) => {
                if (e.pointerType === "mouse" && stage !== "dissolving") {
                  resetFocus();
                }
              }}
              onPointerDown={(e) => {
                if (e.pointerType !== "mouse" && stage !== "dissolving") {
                  suppressNextClickRef.current = false;
                  pointerStartRef.current = { x: e.clientX, y: e.clientY };
                  startHold(article, e.pointerType);
                }
              }}
              onPointerMove={(e) => {
                if (
                  e.pointerType !== "mouse" &&
                  pointerStartRef.current &&
                  stage === "arming"
                ) {
                  const dx = Math.abs(e.clientX - pointerStartRef.current.x);
                  const dy = Math.abs(e.clientY - pointerStartRef.current.y);
                  if (dx > 10 || dy > 10) {
                    resetFocus();
                  }
                }
              }}
              onPointerUp={(e) => {
                if (e.pointerType !== "mouse") {
                  const heldMs = performance.now() - holdStartAtRef.current;
                  if (stage === "dissolving") return;
                  if (heldMs >= 450) {
                    suppressNextClickRef.current = true;
                    resetFocus();
                  } else {
                    resetFocus();
                  }
                }
              }}
              onPointerCancel={() => {
                if (stage !== "dissolving") resetFocus();
              }}
              onContextMenu={(e) => {
                if (activePointerTypeRef.current !== "mouse" && isThisFocused) {
                  e.preventDefault();
                }
              }}
              onClick={() => {
                if (suppressNextClickRef.current) {
                  suppressNextClickRef.current = false;
                  return;
                }
                clearTimers();
                onFocusStageChange?.(false);
                onSelectArticle(article);
              }}
              onKeyDown={(e) => {
                if (e.key === "Enter" || e.key === " ") {
                  e.preventDefault();
                  clearTimers();
                  onFocusStageChange?.(false);
                  onSelectArticle(article);
                }
              }}
              className={`${spanClass} group relative overflow-hidden rounded-xl bg-[#E8E1D5] cursor-pointer select-none focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#2F5A45] focus-visible:ring-offset-2 focus-visible:ring-offset-[#FAF8F4] transition-[opacity,filter,transform,box-shadow] duration-700 ease-out ${
                isDimmed
                  ? "opacity-[0.06] blur-[2.5px] scale-[0.98] pointer-events-none"
                  : isThisRevealed || isThisDissolving
                  ? "z-40 opacity-100 scale-[1.015] shadow-2xl shadow-[#1C1917]/20"
                  : "z-10 opacity-100"
              }`}
              style={{ touchAction: "pan-y" }}
            >
              {/* Full-bleed photograph */}
              {!hasImgError && article.imageUrl ? (
                <img
                  src={article.imageUrl}
                  alt={article.title}
                  referrerPolicy="no-referrer"
                  draggable={false}
                  onError={() =>
                    setImgErrors((prev) => ({ ...prev, [article.id]: true }))
                  }
                  className={`w-full h-full object-cover transition-transform duration-1000 ease-out ${
                    isThisFocused ? "scale-[1.045]" : "group-hover:scale-[1.025]"
                  }`}
                />
              ) : (
                <div className="w-full h-full flex items-center justify-center bg-gradient-to-br from-[#EAE4D9] to-[#D6CDBD] text-[#5B564F] font-serif text-xl italic p-6 text-center">
                  {article.title}
                </div>
              )}

              {/* Lead article calm resting scrim so the flagship essay is immediately recognizable */}
              <div
                className={`absolute inset-0 bg-gradient-to-t transition-opacity duration-500 ${
                  isThisRevealed || isThisDissolving
                    ? "from-[#141210]/90 via-[#141210]/55 to-[#141210]/20 opacity-100"
                    : isLead
                    ? "from-[#141210]/80 via-[#141210]/20 to-transparent opacity-100"
                    : isThisArming
                    ? "from-[#141210]/70 via-[#141210]/20 to-transparent opacity-100"
                    : "from-[#141210]/45 via-transparent to-transparent opacity-0 sm:group-hover:opacity-100"
                }`}
              />

              {/* Lead Resting Editorial Title (discreet, warm, unmistakable anchor) */}
              {isLead && !isThisRevealed && !isThisDissolving && (
                <div className="absolute inset-x-0 bottom-0 p-4 sm:p-6 lg:p-8 text-[#FAF8F4] pointer-events-none">
                  <p className="text-[11.5px] sm:text-[12.5px] text-[#E6E0D6] tracking-wide mb-1.5 tabular-nums">
                    <span className="font-medium text-[#FAF8F4]">
                      {CATEGORY_LABELS[article.category] || article.category}
                    </span>
                    <span className="mx-1.5 opacity-60" aria-hidden="true">·</span>
                    <span>{article.readTime}</span>
                  </p>
                  <h2 className="font-serif text-2xl sm:text-3xl lg:text-[2.35rem] font-semibold leading-[1.12] tracking-tight text-balance line-clamp-3">
                    {article.title}
                  </h2>
                </div>
              )}

              {/* Quick title hint on non-lead cards while arming (0s–4.5s) */}
              {!isLead && isThisArming && (
                <div className="absolute inset-x-0 bottom-0 p-3.5 sm:p-4 text-[#FAF8F4] pointer-events-none transition-opacity duration-300">
                  <p className="font-serif text-base sm:text-lg font-semibold leading-snug line-clamp-2">
                    {article.title}
                  </p>
                </div>
              )}

              {/* Stage 1 (4.5s–10s): Full Article Metadata Revealed */}
              {(isThisRevealed || isThisDissolving) && (
                <div className="absolute inset-0 flex flex-col justify-between p-4 sm:p-6 text-[#FAF8F4] pointer-events-none">
                  <div className="flex items-start justify-between gap-2 text-[11.5px] sm:text-[12px] text-[#EAE4D9] tabular-nums">
                    <span className="font-medium text-[#FAF8F4]">
                      {CATEGORY_LABELS[article.category] || article.category}
                    </span>
                    <span>{article.readTime}</span>
                  </div>

                  <div className="space-y-1.5 sm:space-y-2.5">
                    <h2
                      className={`font-serif font-semibold leading-[1.14] tracking-tight text-balance ${
                        isLead
                          ? "text-2xl sm:text-3xl lg:text-4xl"
                          : "text-lg sm:text-xl lg:text-2xl line-clamp-3"
                      }`}
                    >
                      {article.title}
                    </h2>

                    <p className="hidden sm:block text-[13px] text-[#E6E0D6]/90 leading-relaxed line-clamp-2">
                      {article.subtitle}
                    </p>

                    <div className="pt-1.5 border-t border-white/20 flex flex-wrap items-center justify-between gap-x-3 gap-y-1 text-[11.5px] sm:text-[12px] text-[#E6E0D6] tabular-nums">
                      <span>
                        <span className="text-[#FAF8F4] font-medium">
                          {article.author}
                        </span>
                        <span className="mx-1.5 opacity-60" aria-hidden="true">·</span>
                        <span>Added {article.date}</span>
                      </span>
                      <span className="text-[#D4E6DC] whitespace-nowrap">
                        {isThisDissolving
                          ? "Opening..."
                          : `Opening in ${secondsLeft}s`}
                      </span>
                    </div>
                  </div>
                </div>
              )}

              {/* Subtle bottom progress hairline during timed hold */}
              {isThisFocused && (
                <div
                  aria-hidden="true"
                  className="absolute inset-x-0 bottom-0 h-[2.5px] bg-white/20 pointer-events-none"
                >
                  <div
                    className="h-full bg-[#DCEAE2] origin-left"
                    style={{
                      transform: `scaleX(${holdProgress})`,
                    }}
                  />
                </div>
              )}
            </article>
          );
        })}
      </div>

      {/* Stage 2 (10s): Calm Full-Viewport Dissolve Into the Article Page */}
      {stage === "dissolving" && focusedArticle && (
        <div
          aria-live="polite"
          className="fixed inset-0 z-50 bg-[#FAF8F4] dark:bg-[#0C1422] flex flex-col items-center justify-center p-6 sm:p-10 transition-opacity duration-700 animate-[fadeIn_450ms_ease-out]"
        >
          <div className="w-full max-w-3xl space-y-6 text-center">
            <div className="w-full aspect-[16/9] rounded-xl overflow-hidden bg-[#EAE4D9] dark:bg-[#131F32] shadow-lg shadow-[#1C1917]/10">
              {!imgErrors[focusedArticle.id] && focusedArticle.imageUrl ? (
                <img
                  src={focusedArticle.imageUrl}
                  alt={focusedArticle.title}
                  referrerPolicy="no-referrer"
                  className="w-full h-full object-cover"
                />
              ) : (
                <div className="w-full h-full flex items-center justify-center text-[#5B564F] dark:text-[#A4B4CB] font-serif text-xl italic">
                  Huemour
                </div>
              )}
            </div>
            <div className="space-y-2 max-w-2xl mx-auto">
              <p className="text-[12.5px] text-[#2F5A45] dark:text-[#8CB5F0] font-medium tabular-nums">
                {CATEGORY_LABELS[focusedArticle.category] || focusedArticle.category}
                <span className="mx-2 text-[#B8B0A2] dark:text-[#4C6282]">·</span>
                {focusedArticle.author}
                <span className="mx-2 text-[#B8B0A2] dark:text-[#4C6282]">·</span>
                {focusedArticle.readTime}
              </p>
              <h2 className="font-serif text-3xl sm:text-4xl font-semibold text-[#1C1917] dark:text-[#EDF2F8] leading-[1.15]">
                {focusedArticle.title}
              </h2>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
