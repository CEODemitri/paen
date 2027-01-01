import { MouseEvent, useState } from "react";
import { Article, Category } from "../types";
import { Bookmark, ArrowUpRight } from "lucide-react";

const CATEGORY_LABELS: Record<Category, string> = {
  science: "Science",
  tech: "Technology",
  politics: "Society",
  culture: "Culture",
  finance: "Economics",
};

interface ArticleCardProps {
  article: Article;
  density?: "lead" | "grid" | "compact";
  isBookmarked: boolean;
  onBookmarkToggle: (id: string, e: MouseEvent) => void;
  onSelect: () => void;
}

export default function ArticleCard({
  article,
  density = "grid",
  isBookmarked,
  onBookmarkToggle,
  onSelect,
}: ArticleCardProps) {
  const [imgError, setImgError] = useState(false);

  if (density === "compact") {
    return (
      <article
        id={`compact-story-${article.id}`}
        onClick={onSelect}
        className="group cursor-pointer flex items-start gap-4 py-4 border-b border-[#E6E0D6] dark:border-[#22324A] hover:bg-[#F3EFE7]/60 dark:hover:bg-[#162338]/70 px-2 -mx-2 rounded transition-colors"
      >
        <div className="w-20 h-16 rounded overflow-hidden bg-[#EAE4D9] dark:bg-[#182740] shrink-0">
          {!imgError && article.imageUrl ? (
            <img
              src={article.imageUrl}
              alt={article.title}
              referrerPolicy="no-referrer"
              onError={() => setImgError(true)}
              className="w-full h-full object-cover"
            />
          ) : (
            <div className="w-full h-full bg-[#E5DEC9] dark:bg-[#182740]" />
          )}
        </div>
        <div className="flex-1 min-w-0">
          <div className="text-[12px] text-[#635E56] dark:text-[#9CB0CA] mb-1">
            <span className="font-medium text-[#2F5A45] dark:text-[#8CB5F0]">
              {CATEGORY_LABELS[article.category] || article.category}
            </span>
            <span className="mx-1.5" aria-hidden="true">·</span>
            <span>{article.readTime}</span>
          </div>
          <h4 className="font-serif font-semibold text-lg text-[#1C1917] dark:text-[#EDF2F8] leading-snug group-hover:text-[#2F5A45] dark:group-hover:text-[#8CB5F0] transition-colors line-clamp-2">
            {article.title}
          </h4>
        </div>
        <ArrowUpRight className="w-4 h-4 text-[#8A8378] dark:text-[#8CA0BC] opacity-0 group-hover:opacity-100 transition-opacity shrink-0 mt-1" />
      </article>
    );
  }

  return (
    <article
      id={`grid-story-${article.id}`}
      onClick={onSelect}
      className="group cursor-pointer flex flex-col h-full pb-6 border-b border-[#E6E0D6] dark:border-[#22324A] hover:border-[#2F5A45]/40 dark:hover:border-[#8CB5F0]/50 transition-colors"
    >
      <div className="aspect-[16/10] w-full overflow-hidden rounded-lg bg-[#EAE4D9] dark:bg-[#162338] mb-5">
        {!imgError && article.imageUrl ? (
          <img
            src={article.imageUrl}
            alt={article.title}
            referrerPolicy="no-referrer"
            onError={() => setImgError(true)}
            className="w-full h-full object-cover transition-transform duration-500 ease-out group-hover:scale-[1.025]"
          />
        ) : (
          <div className="w-full h-full flex items-center justify-center bg-gradient-to-br from-[#EAE4D9] to-[#D8CFC0] dark:from-[#162338] dark:to-[#0F1929] text-[#635E56] dark:text-[#A4B4CB] font-serif italic text-base">
            Huemour
          </div>
        )}
      </div>

      <div className="flex items-center justify-between gap-3 text-[12.5px] text-[#635E56] dark:text-[#9CB0CA] mb-2.5">
        <div className="flex items-center gap-x-2">
          <span className="font-medium text-[#2F5A45] dark:text-[#8CB5F0]">
            {CATEGORY_LABELS[article.category] || article.category}
          </span>
          <span aria-hidden="true">·</span>
          <span>{article.readTime}</span>
        </div>

        <button
          id={`btn-bookmark-grid-${article.id}`}
          onClick={(e) => onBookmarkToggle(article.id, e)}
          className="text-[#8A8378] dark:text-[#8CA0BC] hover:text-[#2F5A45] dark:hover:text-[#8CB5F0] transition-colors p-1 -mr-1"
          title={isBookmarked ? "Remove from saved" : "Save essay"}
          aria-label={isBookmarked ? "Remove from saved" : "Save essay"}
        >
          <Bookmark
            className={`w-4 h-4 ${isBookmarked ? "fill-[#2F5A45] text-[#2F5A45] dark:fill-[#8CB5F0] dark:text-[#8CB5F0]" : ""}`}
          />
        </button>
      </div>

      <h3 className="font-serif text-2xl font-semibold text-[#1C1917] dark:text-[#EDF2F8] leading-[1.2] group-hover:text-[#2F5A45] dark:group-hover:text-[#8CB5F0] transition-colors line-clamp-3">
        {article.title}
      </h3>

      <p className="text-[14.5px] text-[#5B564F] dark:text-[#A4B4CB] mt-3 leading-relaxed line-clamp-3">
        {article.subtitle}
      </p>

      <div className="mt-auto pt-5 flex items-center justify-between text-[12.5px] text-[#635E56] dark:text-[#9CB0CA]">
        <span>By {article.author}</span>
        <span>{article.date}</span>
      </div>
    </article>
  );
}
