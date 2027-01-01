import { MouseEvent, useState } from "react";
import { Article, Category } from "../types";
import { Bookmark, ArrowRight } from "lucide-react";

const CATEGORY_LABELS: Record<Category, string> = {
  science: "Science",
  tech: "Technology",
  politics: "Society",
  culture: "Culture",
  finance: "Economics",
};

interface EditorialHeroProps {
  leadArticle: Article;
  bookmarks: string[];
  onBookmarkToggle: (id: string, e: MouseEvent) => void;
  onSelectArticle: (article: Article) => void;
}

export default function EditorialHero({
  leadArticle,
  bookmarks,
  onBookmarkToggle,
  onSelectArticle,
}: EditorialHeroProps) {
  const [imgError, setImgError] = useState(false);
  const isSaved = bookmarks.includes(leadArticle.id);

  return (
    <section id="editorial-lead-section" className="w-full">
      <article
        onClick={() => onSelectArticle(leadArticle)}
        className="group cursor-pointer grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-stretch"
      >
        {/* Left: Calm editorial photograph */}
        <div className="lg:col-span-7 overflow-hidden rounded-lg bg-[#EAE4D9] aspect-[16/10] lg:aspect-auto lg:min-h-[380px]">
          {!imgError && leadArticle.imageUrl ? (
            <img
              src={leadArticle.imageUrl}
              alt={leadArticle.title}
              referrerPolicy="no-referrer"
              onError={() => setImgError(true)}
              className="w-full h-full object-cover transition-transform duration-700 ease-out group-hover:scale-[1.02]"
            />
          ) : (
            <div className="w-full h-full flex items-center justify-center bg-gradient-to-br from-[#EAE4D9] to-[#D8CFC0] text-[#635E56] font-serif text-xl italic px-6 text-center">
              Huemour
            </div>
          )}
        </div>

        {/* Right: Balanced typography & clear CTA */}
        <div className="lg:col-span-5 flex flex-col justify-between py-1 lg:py-3">
          <div>
            <div className="flex items-center justify-between gap-4 mb-4">
              <div className="text-[12.5px] text-[#635E56] flex flex-wrap items-center gap-x-2 gap-y-1">
                <span className="font-medium text-[#2F5A45]">
                  {CATEGORY_LABELS[leadArticle.category] || leadArticle.category}
                </span>
                <span aria-hidden="true">·</span>
                <span>{leadArticle.readTime}</span>
              </div>

              <button
                id={`btn-bookmark-lead-${leadArticle.id}`}
                onClick={(e) => onBookmarkToggle(leadArticle.id, e)}
                className="text-[#635E56] hover:text-[#2F5A45] transition-colors p-1 -mr-1"
                title={isSaved ? "Remove from saved" : "Save essay"}
                aria-label={isSaved ? "Remove from saved" : "Save essay"}
              >
                <Bookmark
                  className={`w-4 h-4 ${isSaved ? "fill-[#2F5A45] text-[#2F5A45]" : ""}`}
                />
              </button>
            </div>

            <h2 className="font-serif text-3xl sm:text-4xl lg:text-[2.65rem] font-semibold text-[#1C1917] leading-[1.15] tracking-tight group-hover:text-[#2F5A45] transition-colors">
              {leadArticle.title}
            </h2>

            <p className="mt-4 text-[15.5px] sm:text-base text-[#524E47] leading-relaxed font-normal">
              {leadArticle.subtitle}
            </p>
          </div>

          <div className="mt-8 pt-5 border-t border-[#E6E0D6] flex items-center justify-between gap-4">
            <div className="text-[13px] text-[#635E56]">
              <span className="font-medium text-[#1C1917]">{leadArticle.author}</span>
              <span className="mx-2" aria-hidden="true">·</span>
              <span>{leadArticle.date}</span>
            </div>

            <span className="inline-flex items-center gap-1.5 text-[13.5px] font-medium text-[#2F5A45] group-hover:gap-2.5 transition-all shrink-0">
              Read essay <ArrowRight className="w-4 h-4" />
            </span>
          </div>
        </div>
      </article>
    </section>
  );
}
