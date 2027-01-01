import { useMemo, useState, MouseEvent } from "react";
import { Article, Highlight, HighlightColor } from "../types";
import { FREE_HIGHLIGHT_LIMIT } from "../lib/db";
import ArticleCard from "./ArticleCard";
import { Download, Search, Trash2, X, ArrowUpRight, Pencil, Check } from "lucide-react";

const SWATCH_COLORS: Record<HighlightColor, { label: string; dot: string }> = {
  sage: { label: "Sage", dot: "bg-[#8EB39A]" },
  amber: { label: "Amber", dot: "bg-[#DFBE76]" },
  stone: { label: "Stone", dot: "bg-[#C7BFB1]" },
};

interface NotebookViewProps {
  articles: Article[];
  bookmarks: string[];
  highlights: Highlight[];
  isSupporter: boolean;
  onBookmarkToggle: (id: string, e?: MouseEvent) => void;
  onSelectArticle: (article: Article) => void;
  onUpdateHighlight: (id: string, updates: { note?: string; color?: HighlightColor }) => void;
  onDeleteHighlight: (id: string) => void;
  onNavigateSupport: () => void;
  onBrowseJournal: () => void;
}

export default function NotebookView({
  articles,
  bookmarks,
  highlights,
  isSupporter,
  onBookmarkToggle,
  onSelectArticle,
  onUpdateHighlight,
  onDeleteHighlight,
  onNavigateSupport,
  onBrowseJournal,
}: NotebookViewProps) {
  const [tab, setTab] = useState<"notes" | "saved">("notes");
  const [search, setSearch] = useState("");
  const [articleFilter, setArticleFilter] = useState<string>("all");
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editNote, setEditNote] = useState("");
  const [exportMsg, setExportMsg] = useState("");

  const savedArticles = useMemo(
    () => articles.filter((a) => bookmarks.includes(a.id)),
    [articles, bookmarks]
  );

  const uniqueAnnotatedArticles = useMemo(() => {
    const map = new Map<string, string>();
    highlights.forEach((h) => {
      if (!map.has(h.articleId)) map.set(h.articleId, h.articleTitle);
    });
    return Array.from(map.entries());
  }, [highlights]);

  const filteredHighlights = useMemo(() => {
    return highlights.filter((h) => {
      if (articleFilter !== "all" && h.articleId !== articleFilter) return false;
      if (search.trim()) {
        const q = search.toLowerCase();
        return (
          h.quote.toLowerCase().includes(q) ||
          (h.note || "").toLowerCase().includes(q) ||
          h.articleTitle.toLowerCase().includes(q)
        );
      }
      return true;
    });
  }, [highlights, articleFilter, search]);

  const handleExport = (format: "md" | "txt") => {
    if (!isSupporter) {
      onNavigateSupport();
      return;
    }
    const items = filteredHighlights;
    if (items.length === 0) return;

    const lines: string[] = [];
    if (format === "md") {
      lines.push("# Huemour Notebook");
      lines.push("");
      items.forEach((h) => {
        lines.push(`## ${h.articleTitle}`);
        lines.push(`> ${h.quote}`);
        if (h.note) {
          lines.push("");
          lines.push(`**Note:** ${h.note}`);
        }
        lines.push("");
        lines.push(`*Saved ${h.createdAt}*`);
        lines.push("");
        lines.push("---");
        lines.push("");
      });
    } else {
      lines.push("HUEMOUR NOTEBOOK");
      lines.push("================");
      lines.push("");
      items.forEach((h) => {
        lines.push(`${h.articleTitle} (${h.createdAt})`);
        lines.push(`"${h.quote}"`);
        if (h.note) lines.push(`Note: ${h.note}`);
        lines.push("");
      });
    }

    const blob = new Blob([lines.join("\n")], { type: "text/plain;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = `huemour-notebook.${format}`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);

    setExportMsg(`Exported ${items.length} item${items.length === 1 ? "" : "s"}`);
    setTimeout(() => setExportMsg(""), 2400);
  };

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-12 sm:py-16">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 pb-8 border-b border-[#E6E0D6] dark:border-[#22324A]">
        <div>
          <p className="text-[12.5px] font-medium text-[#2F5A45] dark:text-[#8CB5F0] mb-2">Personal library</p>
          <h1 className="font-serif text-4xl sm:text-5xl font-semibold text-[#1C1917] dark:text-[#EDF2F8] leading-tight">
            Notebook
          </h1>
          <p className="text-[15px] text-[#5B564F] dark:text-[#A4B4CB] mt-2 max-w-xl leading-relaxed">
            Every passage you’ve highlighted, private note you’ve kept, and essay you’ve bookmarked—all in one quiet place.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2 shrink-0">
          {exportMsg && (
            <span className="text-xs font-medium text-[#2F5A45] dark:text-[#8CB5F0] mr-1 inline-flex items-center gap-1">
              <Check className="w-3.5 h-3.5" /> {exportMsg}
            </span>
          )}
          <button
            onClick={() => handleExport("md")}
            disabled={isSupporter && filteredHighlights.length === 0}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full border border-[#DFD8CC] dark:border-[#263854] bg-white dark:bg-[#121C2E] hover:border-[#2F5A45] dark:hover:border-[#8CB5F0] text-xs font-medium text-[#1C1917] dark:text-[#EDF2F8] disabled:opacity-50 transition-colors whitespace-nowrap"
          >
            <Download className="w-3.5 h-3.5 text-[#2F5A45] dark:text-[#8CB5F0]" />
            {isSupporter ? "Export Markdown" : "Export (Supporter)"}
          </button>
        </div>
      </div>

      {/* Mode Tabs */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 py-6">
        <div className="flex items-center gap-6">
          <button
            onClick={() => setTab("notes")}
            className={`text-sm pb-1 border-b-[1.5px] transition-colors whitespace-nowrap tabular-nums ${
              tab === "notes"
                ? "border-[#2F5A45] text-[#1C1917] dark:border-[#8CB5F0] dark:text-[#EDF2F8] font-medium"
                : "border-transparent text-[#635E56] hover:text-[#1C1917] dark:text-[#9CB0CA] dark:hover:text-[#EDF2F8]"
            }`}
          >
            Highlights & Notes ({highlights.length})
          </button>
          <button
            onClick={() => setTab("saved")}
            className={`text-sm pb-1 border-b-[1.5px] transition-colors whitespace-nowrap tabular-nums ${
              tab === "saved"
                ? "border-[#2F5A45] text-[#1C1917] dark:border-[#8CB5F0] dark:text-[#EDF2F8] font-medium"
                : "border-transparent text-[#635E56] hover:text-[#1C1917] dark:text-[#9CB0CA] dark:hover:text-[#EDF2F8]"
            }`}
          >
            Saved Essays ({savedArticles.length})
          </button>
        </div>

        {!isSupporter && tab === "notes" && (
          <button
            onClick={onNavigateSupport}
            className="text-xs text-[#635E56] dark:text-[#9CB0CA] hover:text-[#2F5A45] dark:hover:text-[#8CB5F0] transition-colors tabular-nums text-left sm:text-right"
          >
            Free tier: {highlights.length}/{FREE_HIGHLIGHT_LIMIT} highlights ·{" "}
            <span className="underline underline-offset-2 text-[#2F5A45] dark:text-[#8CB5F0]">Unlock unlimited</span>
          </button>
        )}
      </div>

      {tab === "notes" ? (
        <div className="space-y-6">
          {highlights.length > 0 && (
            <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
              <div className="relative flex-1 max-w-sm">
                <Search className="w-4 h-4 text-[#8A8378] dark:text-[#7E94B2] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                <input
                  type="text"
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  placeholder="Search quotes or notes..."
                  className="w-full pl-9 pr-8 py-2 rounded-md bg-white dark:bg-[#121C2E] border border-[#DFD8CC] dark:border-[#24344E] text-sm text-[#1C1917] dark:text-[#EDF2F8] placeholder-[#8E877D] dark:placeholder-[#7A8EA9] focus:outline-none focus:border-[#2F5A45] dark:focus:border-[#8CB5F0]"
                />
                {search && (
                  <button
                    onClick={() => setSearch("")}
                    aria-label="Clear search"
                    className="absolute right-2.5 top-1/2 -translate-y-1/2 text-[#8A8378] dark:text-[#9CB0CA] hover:text-[#1C1917] dark:hover:text-[#EDF2F8]"
                  >
                    <X className="w-3.5 h-3.5" />
                  </button>
                )}
              </div>

              {uniqueAnnotatedArticles.length > 1 && (
                <select
                  value={articleFilter}
                  onChange={(e) => setArticleFilter(e.target.value)}
                  className="px-3 py-2 rounded-md bg-white dark:bg-[#121C2E] border border-[#DFD8CC] dark:border-[#24344E] text-sm text-[#1C1917] dark:text-[#EDF2F8] focus:outline-none focus:border-[#2F5A45] dark:focus:border-[#8CB5F0] max-w-xs"
                >
                  <option value="all">All essays</option>
                  {uniqueAnnotatedArticles.map(([id, title]) => (
                    <option key={id} value={id}>
                      {title.length > 48 ? `${title.slice(0, 48)}…` : title}
                    </option>
                  ))}
                </select>
              )}
            </div>
          )}

          {filteredHighlights.length === 0 ? (
            <div className="py-16 px-6 text-center rounded-lg border border-dashed border-[#DFD8CC] dark:border-[#24344E] bg-white/50 dark:bg-[#121C2E]/60">
              <h3 className="font-serif text-2xl font-semibold text-[#1C1917] dark:text-[#EDF2F8]">
                {highlights.length === 0 ? "Your notebook is quiet for now" : "No matching highlights"}
              </h3>
              <p className="text-sm text-[#635E56] dark:text-[#A4B4CB] mt-2 max-w-md mx-auto leading-relaxed">
                {highlights.length === 0
                  ? "Open any essay and select a sentence that stays with you to highlight it or jot down a private note."
                  : "Try clearing your search or choosing another essay."}
              </p>
              <button
                onClick={highlights.length === 0 ? onBrowseJournal : () => { setSearch(""); setArticleFilter("all"); }}
                className="mt-5 px-5 py-2 rounded-full bg-[#2F5A45] hover:bg-[#254937] text-[#FAF8F4] dark:bg-[#8CB5F0] dark:hover:bg-[#A6C7F5] dark:text-[#0C1422] text-sm font-medium transition-colors"
              >
                {highlights.length === 0 ? "Browse essays" : "Clear filters"}
              </button>
            </div>
          ) : (
            <div className="space-y-4">
              {filteredHighlights.map((h) => {
                const targetArticle = articles.find((a) => a.id === h.articleId);
                const swatch = SWATCH_COLORS[h.color] || SWATCH_COLORS.sage;
                const isEditing = editingId === h.id;

                return (
                  <article
                    key={h.id}
                    className="p-6 rounded-lg bg-white dark:bg-[#121C2E] border border-[#E6E0D6] dark:border-[#22324A] space-y-3"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-[#635E56] dark:text-[#9CB0CA]">
                      <div className="flex items-center gap-2 min-w-0">
                        <span className={`w-2.5 h-2.5 rounded-full shrink-0 ${swatch.dot}`} />
                        <button
                          onClick={() => targetArticle && onSelectArticle(targetArticle)}
                          className="font-medium text-[#1C1917] dark:text-[#EDF2F8] hover:text-[#2F5A45] dark:hover:text-[#8CB5F0] transition-colors truncate inline-flex items-center gap-1"
                        >
                          <span className="truncate">{h.articleTitle}</span>
                          <ArrowUpRight className="w-3.5 h-3.5 shrink-0" />
                        </button>
                      </div>
                      <span className="tabular-nums shrink-0">{h.createdAt}</span>
                    </div>

                    <blockquote className="font-serif italic text-lg leading-relaxed text-[#1C1917] dark:text-[#EDF2F8]">
                      “{h.quote}”
                    </blockquote>

                    {isEditing ? (
                      <div className="pt-2 space-y-2.5">
                        <textarea
                          rows={3}
                          autoFocus
                          value={editNote}
                          onChange={(e) => setEditNote(e.target.value)}
                          placeholder="Write your reflection..."
                          className="w-full p-3 rounded-md bg-[#FAF8F4] dark:bg-[#0C1422] border border-[#DFD8CC] dark:border-[#24344E] text-sm text-[#1C1917] dark:text-[#EDF2F8] focus:outline-none focus:border-[#2F5A45] dark:focus:border-[#8CB5F0]"
                        />
                        <div className="flex justify-end gap-2">
                          <button
                            onClick={() => setEditingId(null)}
                            className="px-3 py-1 text-xs text-[#635E56] dark:text-[#9CB0CA] hover:text-[#1C1917] dark:hover:text-[#EDF2F8]"
                          >
                            Cancel
                          </button>
                          <button
                            onClick={() => {
                              onUpdateHighlight(h.id, { note: editNote.trim() || undefined });
                              setEditingId(null);
                            }}
                            className="px-3.5 py-1 rounded-full bg-[#2F5A45] dark:bg-[#8CB5F0] text-white dark:text-[#0C1422] text-xs font-medium"
                          >
                            Save note
                          </button>
                        </div>
                      </div>
                    ) : h.note ? (
                      <div className="pt-3 border-t border-[#EEE8DE] dark:border-[#22324A] text-sm text-[#524E47] dark:text-[#C0CEE2] leading-relaxed">
                        {h.note}
                      </div>
                    ) : null}

                    {!isEditing && (
                      <div className="pt-2 flex items-center justify-end gap-4 text-xs">
                        <button
                          onClick={() => {
                            setEditingId(h.id);
                            setEditNote(h.note || "");
                          }}
                          className="inline-flex items-center gap-1 text-[#635E56] dark:text-[#9CB0CA] hover:text-[#2F5A45] dark:hover:text-[#8CB5F0]"
                        >
                          <Pencil className="w-3.5 h-3.5" />
                          {h.note ? "Edit note" : "Add note"}
                        </button>
                        <button
                          onClick={() => onDeleteHighlight(h.id)}
                          className="inline-flex items-center gap-1 text-[#635E56] dark:text-[#9CB0CA] hover:text-[#9A3412] dark:hover:text-[#F29C8E]"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                          Remove
                        </button>
                      </div>
                    )}
                  </article>
                );
              })}
            </div>
          )}
        </div>
      ) : savedArticles.length === 0 ? (
        <div className="py-16 px-6 text-center rounded-lg border border-dashed border-[#DFD8CC] dark:border-[#24344E] bg-white/50 dark:bg-[#121C2E]/60">
          <h3 className="font-serif text-2xl font-semibold text-[#1C1917] dark:text-[#EDF2F8]">No saved essays yet</h3>
          <p className="text-sm text-[#635E56] dark:text-[#A4B4CB] mt-2 max-w-md mx-auto leading-relaxed">
            Tap the bookmark icon on any essay to keep it ready here whenever you want to read slowly.
          </p>
          <button
            onClick={onBrowseJournal}
            className="mt-5 px-5 py-2 rounded-full bg-[#2F5A45] hover:bg-[#254937] text-[#FAF8F4] dark:bg-[#8CB5F0] dark:hover:bg-[#A6C7F5] dark:text-[#0C1422] text-sm font-medium transition-colors"
          >
            Browse essays
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-x-10 gap-y-12">
          {savedArticles.map((art) => (
            <ArticleCard
              key={art.id}
              article={art}
              density="grid"
              isBookmarked
              onBookmarkToggle={onBookmarkToggle}
              onSelect={() => onSelectArticle(art)}
            />
          ))}
        </div>
      )}
    </div>
  );
}
