import { useMemo, useState } from "react";
import { Article, ArticleStatus, Category, Question, SupportTip, User } from "../types";
import {
  Check,
  Edit3,
  Eye,
  EyeOff,
  Feather,
  Heart,
  MessageSquare,
  PenLine,
  Trash2,
} from "lucide-react";

const CATEGORY_OPTIONS: { value: Category; label: string }[] = [
  { value: "science", label: "Science" },
  { value: "tech", label: "Technology" },
  { value: "politics", label: "Society" },
  { value: "culture", label: "Culture" },
  { value: "finance", label: "Economics" },
];

const DEFAULT_COVER_IMAGES: Record<Category, string> = {
  science: "https://images.unsplash.com/photo-1507668077129-56e32842fceb?q=80&w=1200&auto=format&fit=crop",
  tech: "https://images.unsplash.com/photo-1518770660439-4636190af475?q=80&w=1200&auto=format&fit=crop",
  politics: "https://images.unsplash.com/photo-1541872703-74c5e44368f9?q=80&w=1200&auto=format&fit=crop",
  culture: "https://images.unsplash.com/photo-1513364776144-60967b0f800f?q=80&w=1200&auto=format&fit=crop",
  finance: "https://images.unsplash.com/photo-1526304640581-d334cdbbf45e?q=80&w=1200&auto=format&fit=crop",
};

interface AuthorPortalProps {
  currentUser: User;
  articles: Article[];
  questions: Question[];
  tips: SupportTip[];
  onSaveArticle: (article: Article) => void;
  onDeleteArticle: (id: string) => void;
  onAnswerQuestion: (id: string, answer: string, isPublic: boolean) => void;
  onDeleteQuestion: (id: string) => void;
  onExit: () => void;
}

export default function AuthorPortal({
  currentUser,
  articles,
  questions,
  tips,
  onSaveArticle,
  onDeleteArticle,
  onAnswerQuestion,
  onDeleteQuestion,
  onExit,
}: AuthorPortalProps) {
  const [activeTab, setActiveTab] = useState<"write" | "essays" | "questions" | "tips">("write");

  // Composer state
  const [editingId, setEditingId] = useState("");
  const [title, setTitle] = useState("");
  const [subtitle, setSubtitle] = useState("");
  const [category, setCategory] = useState<Category>("science");
  const [imageUrl, setImageUrl] = useState("");
  const [sourcesText, setSourcesText] = useState("");
  const [body, setBody] = useState("");
  const [previewMode, setPreviewMode] = useState(false);

  // Feedback & inline delete confirmations (no window.alert / confirm)
  const [notice, setNotice] = useState<{ kind: "ok" | "err"; text: string } | null>(null);
  const [confirmDeleteArticleId, setConfirmDeleteArticleId] = useState<string | null>(null);
  const [confirmDeleteQuestionId, setConfirmDeleteQuestionId] = useState<string | null>(null);

  // Q&A reply drafts keyed by question id
  const [replyDrafts, setReplyDrafts] = useState<Record<string, { text: string; isPublic: boolean }>>({});

  const flashNotice = (kind: "ok" | "err", text: string) => {
    setNotice({ kind, text });
    window.setTimeout(() => setNotice(null), 3500);
  };

  const wordCount = useMemo(() => {
    const trimmed = body.trim();
    if (!trimmed) return 0;
    return trimmed.split(/\s+/).length;
  }, [body]);

  const estimatedReadTime = `${Math.max(1, Math.round(wordCount / 220))} min read`;

  const openQuestionsCount = useMemo(
    () => questions.filter((q) => q.status === "open").length,
    [questions]
  );

  const totalTipsAmount = useMemo(
    () => tips.reduce((sum, tip) => sum + tip.amount, 0),
    [tips]
  );

  const manageableArticles = useMemo(() => {
    if (currentUser.role === "admin") return articles;
    return articles.filter(
      (a) =>
        a.authorId === currentUser.id ||
        a.author.toLowerCase() === currentUser.name.toLowerCase()
    );
  }, [articles, currentUser]);

  const sortedQuestions = useMemo(() => {
    return [...questions].sort((a, b) => {
      if (a.status !== b.status) return a.status === "open" ? -1 : 1;
      if (Boolean(a.isPriority) !== Boolean(b.isPriority)) return a.isPriority ? -1 : 1;
      return b.upvotes - a.upvotes;
    });
  }, [questions]);

  const resetComposer = () => {
    setEditingId("");
    setTitle("");
    setSubtitle("");
    setCategory("science");
    setImageUrl("");
    setSourcesText("");
    setBody("");
    setPreviewMode(false);
  };

  const handleSaveEssay = (targetStatus: ArticleStatus) => {
    if (!title.trim() || !body.trim()) {
      flashNotice("err", "Add a title and essay body before saving.");
      return;
    }

    const existing = editingId ? articles.find((a) => a.id === editingId) : undefined;
    const sources = sourcesText
      .split(/\r?\n/)
      .map((line) => line.trim())
      .filter(Boolean);

    const article: Article = {
      id: editingId || `art-${Date.now()}`,
      title: title.trim(),
      subtitle: subtitle.trim() || "An independent essay from Huemour.",
      content: body.trim(),
      category,
      author: existing?.author || currentUser.name,
      authorId: existing?.authorId || currentUser.id,
      authorImage:
        existing?.authorImage ||
        currentUser.avatarUrl ||
        "https://images.unsplash.com/photo-1534528741775-53994a69daeb?q=80&w=150&auto=format&fit=crop",
      authorBio:
        existing?.authorBio ||
        currentUser.bio ||
        `${currentUser.name} writes independent essays for Huemour.`,
      imageUrl: imageUrl.trim() || existing?.imageUrl || DEFAULT_COVER_IMAGES[category],
      date:
        existing?.date ||
        new Date().toLocaleDateString("en-US", {
          month: "long",
          day: "numeric",
          year: "numeric",
        }),
      readTime: wordCount > 0 ? estimatedReadTime : existing?.readTime || "4 min read",
      sources: sources.length > 0 ? sources : ["Independent field reporting"],
      factChecked: targetStatus === "published",
      objectivityRating: existing?.objectivityRating ?? 96,
      likes: existing?.likes ?? 0,
      status: targetStatus,
      editorialNotes: existing?.editorialNotes,
      submittedAt: targetStatus === "pending_review" ? new Date().toISOString() : existing?.submittedAt,
    };

    onSaveArticle(article);
    flashNotice(
      "ok",
      targetStatus === "published"
        ? "Published to the journal."
        : targetStatus === "pending_review"
        ? "Submitted to the Admin Desk for review."
        : "Saved as a draft."
    );
    resetComposer();
  };

  const handleLoadForEdit = (art: Article) => {
    setEditingId(art.id);
    setTitle(art.title);
    setSubtitle(art.subtitle);
    setCategory(art.category);
    setImageUrl(art.imageUrl);
    setSourcesText((art.sources || []).join("\n"));
    setBody(art.content);
    setPreviewMode(false);
    setActiveTab("write");
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const handleTogglePublish = (art: Article) => {
    const isLive = art.status === "published" || !art.status;
    if (currentUser.role !== "admin") {
      if (isLive) {
        onSaveArticle({ ...art, status: "draft", factChecked: false });
        flashNotice("ok", "Moved to drafts.");
      } else {
        onSaveArticle({
          ...art,
          status: "pending_review",
          submittedAt: new Date().toISOString(),
        });
        flashNotice("ok", "Submitted to the Admin Desk for review.");
      }
      return;
    }
    onSaveArticle({
      ...art,
      status: isLive ? "draft" : "published",
      factChecked: !isLive,
    });
    flashNotice("ok", isLive ? "Moved to drafts." : "Published to the journal.");
  };

  const getReplyState = (q: Question) => {
    return replyDrafts[q.id] ?? { text: q.answer || "", isPublic: q.isPublic };
  };

  const updateReplyState = (q: Question, patch: Partial<{ text: string; isPublic: boolean }>) => {
    const current = getReplyState(q);
    setReplyDrafts((prev) => ({
      ...prev,
      [q.id]: { ...current, ...patch },
    }));
  };

  const handleSaveReply = (q: Question) => {
    const draft = getReplyState(q);
    if (!draft.text.trim()) {
      flashNotice("err", "Write a response before saving.");
      return;
    }
    onAnswerQuestion(q.id, draft.text.trim(), draft.isPublic);
    flashNotice("ok", draft.isPublic ? "Reply published to Q&A." : "Reply saved privately.");
  };

  const previewParagraphs = useMemo(
    () =>
      body
        .split(/\n\s*\n/)
        .map((p) => p.trim())
        .filter(Boolean),
    [body]
  );

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-12 sm:py-16" id="writer-desk">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 pb-8 border-b border-[#E6E0D6]">
        <div>
          <p className="text-[12.5px] font-medium text-[#2F5A45] tracking-wide mb-2">
            Writer Desk
          </p>
          <h1 className="font-serif text-3xl sm:text-4xl font-semibold text-[#1C1917] tracking-tight">
            Publish calmly, {currentUser.name.split(" ")[0]}.
          </h1>
          <p className="text-sm text-[#635E56] mt-1.5">
            Draft essays, reply directly to reader questions, and see voluntary support.
          </p>
        </div>

        <button
          type="button"
          onClick={onExit}
          className="self-start sm:self-auto px-4 py-2 rounded-full border border-[#DCD4C6] bg-white hover:border-[#2F5A45] text-[13px] font-medium text-[#1C1917] transition-colors whitespace-nowrap"
        >
          Back to Journal
        </button>
      </div>

      {/* Inline Feedback Banner */}
      {notice && (
        <div
          role="status"
          className={`mt-6 px-4 py-3 rounded-md border text-sm flex items-center gap-2 ${
            notice.kind === "ok"
              ? "bg-[#EFF5F1] border-[#C6D8CD] text-[#234535]"
              : "bg-[#FBF3F1] border-[#E8C9C3] text-[#7A3528]"
          }`}
        >
          {notice.kind === "ok" && <Check className="w-4 h-4 shrink-0" />}
          <span>{notice.text}</span>
        </div>
      )}

      {/* Tabs */}
      <div className="mt-8 flex flex-wrap items-center gap-6 border-b border-[#E6E0D6] text-[14px]">
        {(
          [
            { id: "write", label: editingId ? "Edit Essay" : "Write", icon: PenLine },
            { id: "essays", label: `Essays (${manageableArticles.length})`, icon: Feather },
            {
              id: "questions",
              label:
                openQuestionsCount > 0
                  ? `Questions (${openQuestionsCount} open)`
                  : `Questions (${questions.length})`,
              icon: MessageSquare,
            },
            { id: "tips", label: `Tips (${tips.length})`, icon: Heart },
          ] as const
        ).map((tab) => {
          const Icon = tab.icon;
          const active = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => setActiveTab(tab.id)}
              className={`inline-flex items-center gap-1.5 pb-3 -mb-[1px] border-b-[1.5px] transition-colors tabular-nums whitespace-nowrap ${
                active
                  ? "border-[#2F5A45] text-[#1C1917] font-medium"
                  : "border-transparent text-[#635E56] hover:text-[#1C1917]"
              }`}
            >
              <Icon className="w-3.5 h-3.5" />
              {tab.label}
            </button>
          );
        })}
      </div>

      {/* WRITE TAB */}
      {activeTab === "write" && (
        <section className="pt-8 space-y-6">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="text-[13px] text-[#635E56] tabular-nums">
              {wordCount} words
              <span className="mx-2 text-[#C8C0B2]">·</span>
              {estimatedReadTime}
            </div>

            <div className="flex items-center gap-2">
              {editingId && (
                <button
                  type="button"
                  onClick={resetComposer}
                  className="px-3 py-1.5 rounded-full text-[12.5px] text-[#635E56] hover:text-[#1C1917] transition-colors"
                >
                  New blank essay
                </button>
              )}
              <button
                type="button"
                onClick={() => setPreviewMode((prev) => !prev)}
                className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full border border-[#DCD4C6] bg-white hover:border-[#2F5A45] text-[12.5px] font-medium text-[#1C1917] transition-colors"
              >
                {previewMode ? (
                  <>
                    <EyeOff className="w-3.5 h-3.5 text-[#635E56]" />
                    Edit
                  </>
                ) : (
                  <>
                    <Eye className="w-3.5 h-3.5 text-[#635E56]" />
                    Live Preview
                  </>
                )}
              </button>
            </div>
          </div>

          {previewMode ? (
            <article className="bg-white border border-[#E6E0D6] rounded-md px-6 sm:px-12 py-10 sm:py-14 space-y-6">
              <div className="space-y-3 border-b border-[#EEE8DE] pb-6">
                <p className="text-[12.5px] font-medium text-[#2F5A45]">
                  {CATEGORY_OPTIONS.find((c) => c.value === category)?.label}
                  <span className="mx-2 text-[#C8C0B2]">·</span>
                  <span className="text-[#635E56] tabular-nums">{estimatedReadTime}</span>
                </p>
                <h2 className="font-serif text-3xl sm:text-4xl font-semibold text-[#1C1917] leading-[1.15]">
                  {title.trim() || "Untitled essay"}
                </h2>
                {subtitle.trim() && (
                  <p className="font-serif text-lg text-[#5B564F] leading-relaxed">
                    {subtitle.trim()}
                  </p>
                )}
              </div>

              {(imageUrl.trim() || DEFAULT_COVER_IMAGES[category]) && (
                <div className="aspect-[16/9] w-full overflow-hidden rounded-sm bg-[#F3EFE7]">
                  <img
                    src={imageUrl.trim() || DEFAULT_COVER_IMAGES[category]}
                    alt=""
                    className="w-full h-full object-cover"
                  />
                </div>
              )}

              <div className="font-serif text-[19px] leading-[1.75] text-[#292524] space-y-5 max-w-[65ch]">
                {previewParagraphs.length === 0 ? (
                  <p className="text-[#8E877D] italic">Start writing to preview your essay here.</p>
                ) : (
                  previewParagraphs.map((para, idx) => {
                    if (para.startsWith("## ")) {
                      return (
                        <h3
                          key={idx}
                          className="font-serif text-2xl font-semibold text-[#1C1917] pt-3"
                        >
                          {para.replace(/^##\s+/, "")}
                        </h3>
                      );
                    }
                    return (
                      <p
                        key={idx}
                        className={
                          idx === 0
                            ? "first-letter:font-serif first-letter:text-5xl first-letter:font-semibold first-letter:float-left first-letter:mr-2.5 first-letter:leading-[0.9] first-letter:text-[#2F5A45]"
                            : ""
                        }
                      >
                        {para}
                      </p>
                    );
                  })
                )}
              </div>

              {sourcesText.trim() && (
                <div className="pt-6 border-t border-[#EEE8DE] text-xs text-[#635E56] space-y-1">
                  <p className="font-medium text-[#1C1917]">Sources</p>
                  {sourcesText
                    .split(/\r?\n/)
                    .map((s) => s.trim())
                    .filter(Boolean)
                    .map((s, idx) => (
                      <p key={idx}>{s}</p>
                    ))}
                </div>
              )}
            </article>
          ) : (
            <div className="bg-white border border-[#E6E0D6] rounded-md p-6 sm:p-8 space-y-5">
              <div>
                <label htmlFor="writer-title" className="block text-[12.5px] font-medium text-[#4A463F] mb-1.5">
                  Title
                </label>
                <input
                  id="writer-title"
                  type="text"
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder="Write a clear, inviting headline"
                  className="w-full px-3.5 py-2.5 rounded-md bg-[#FAF8F4] border border-[#DCD4C6] font-serif text-2xl text-[#1C1917] placeholder-[#9B9387] focus:outline-none focus:border-[#2F5A45] transition-colors"
                />
              </div>

              <div>
                <label htmlFor="writer-subtitle" className="block text-[12.5px] font-medium text-[#4A463F] mb-1.5">
                  Subtitle
                </label>
                <input
                  id="writer-subtitle"
                  type="text"
                  value={subtitle}
                  onChange={(e) => setSubtitle(e.target.value)}
                  placeholder="A one-sentence summary of what readers will explore"
                  className="w-full px-3.5 py-2 rounded-md bg-[#FAF8F4] border border-[#DCD4C6] text-sm text-[#1C1917] placeholder-[#9B9387] focus:outline-none focus:border-[#2F5A45] transition-colors"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label htmlFor="writer-category" className="block text-[12.5px] font-medium text-[#4A463F] mb-1.5">
                    Topic
                  </label>
                  <select
                    id="writer-category"
                    value={category}
                    onChange={(e) => setCategory(e.target.value as Category)}
                    className="w-full px-3.5 py-2 rounded-md bg-[#FAF8F4] border border-[#DCD4C6] text-sm text-[#1C1917] focus:outline-none focus:border-[#2F5A45] transition-colors"
                  >
                    {CATEGORY_OPTIONS.map((opt) => (
                      <option key={opt.value} value={opt.value}>
                        {opt.label}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label htmlFor="writer-cover" className="block text-[12.5px] font-medium text-[#4A463F] mb-1.5">
                    Cover image URL <span className="text-[#8E877D] font-normal">(optional)</span>
                  </label>
                  <input
                    id="writer-cover"
                    type="text"
                    value={imageUrl}
                    onChange={(e) => setImageUrl(e.target.value)}
                    placeholder="Leave blank for a calm default photo"
                    className="w-full px-3.5 py-2 rounded-md bg-[#FAF8F4] border border-[#DCD4C6] text-sm text-[#1C1917] placeholder-[#9B9387] focus:outline-none focus:border-[#2F5A45] transition-colors"
                  />
                </div>
              </div>

              <div>
                <label htmlFor="writer-body" className="block text-[12.5px] font-medium text-[#4A463F] mb-1.5">
                  Essay
                </label>
                <textarea
                  id="writer-body"
                  value={body}
                  onChange={(e) => setBody(e.target.value)}
                  rows={14}
                  placeholder={"Write freely here.\n\nSeparate paragraphs with a blank line, and prefix section headings with ## ."}
                  className="w-full px-4 py-3.5 rounded-md bg-[#FAF8F4] border border-[#DCD4C6] font-serif text-[18px] leading-[1.7] text-[#1C1917] placeholder-[#9B9387] focus:outline-none focus:border-[#2F5A45] transition-colors resize-y"
                />
              </div>

              <div>
                <label htmlFor="writer-sources" className="block text-[12.5px] font-medium text-[#4A463F] mb-1.5">
                  Sources <span className="text-[#8E877D] font-normal">(optional, one per line)</span>
                </label>
                <textarea
                  id="writer-sources"
                  value={sourcesText}
                  onChange={(e) => setSourcesText(e.target.value)}
                  rows={2}
                  placeholder="Field interview notes, October 2026"
                  className="w-full px-3.5 py-2 rounded-md bg-[#FAF8F4] border border-[#DCD4C6] text-sm text-[#1C1917] placeholder-[#9B9387] focus:outline-none focus:border-[#2F5A45] transition-colors resize-y"
                />
              </div>
            </div>
          )}

          {/* Action Bar */}
          <div className="flex flex-wrap items-center justify-end gap-3 pt-1">
            <button
              type="button"
              onClick={() => handleSaveEssay("draft")}
              className="px-5 py-2.5 rounded-full border border-[#DCD4C6] bg-white hover:border-[#2F5A45] text-[13.5px] font-medium text-[#1C1917] transition-colors"
            >
              Save draft
            </button>
            <button
              type="button"
              onClick={() =>
                handleSaveEssay(currentUser.role === "admin" ? "published" : "pending_review")
              }
              className="px-6 py-2.5 rounded-full bg-[#2F5A45] hover:bg-[#254937] text-[#FAF8F4] text-[13.5px] font-medium transition-colors"
            >
              {currentUser.role === "admin"
                ? editingId
                  ? "Save & Publish"
                  : "Publish"
                : "Submit for review"}
            </button>
          </div>
        </section>
      )}

      {/* ESSAYS TAB */}
      {activeTab === "essays" && (
        <section className="pt-8 space-y-4">
          {manageableArticles.length === 0 ? (
            <div className="py-16 text-center border border-dashed border-[#DFD8CC] rounded-md bg-white/60">
              <p className="font-serif text-2xl text-[#1C1917]">No essays yet</p>
              <p className="text-sm text-[#635E56] mt-1.5">
                Start your first piece in the Write tab whenever you feel ready.
              </p>
              <button
                type="button"
                onClick={() => setActiveTab("write")}
                className="mt-5 px-4 py-2 rounded-full bg-[#2F5A45] hover:bg-[#254937] text-[#FAF8F4] text-sm font-medium transition-colors"
              >
                Open composer
              </button>
            </div>
          ) : (
            <div className="divide-y divide-[#E6E0D6] border border-[#E6E0D6] rounded-md bg-white">
              {manageableArticles.map((art) => {
                const isLive = art.status === "published" || !art.status;
                const confirming = confirmDeleteArticleId === art.id;
                return (
                  <div
                    key={art.id}
                    className="p-5 sm:p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
                  >
                    <div className="min-w-0 space-y-1">
                      <p className="text-[12px] text-[#635E56] tabular-nums">
                        <span className={isLive ? "text-[#2F5A45] font-medium" : "text-[#7D6639] font-medium"}>
                          {isLive ? "Published" : art.status === "pending_review" ? "In review" : "Draft"}
                        </span>
                        <span className="mx-2 text-[#C8C0B2]">·</span>
                        {CATEGORY_OPTIONS.find((c) => c.value === art.category)?.label || art.category}
                        <span className="mx-2 text-[#C8C0B2]">·</span>
                        {art.date}
                        <span className="mx-2 text-[#C8C0B2]">·</span>
                        {art.readTime}
                      </p>
                      <h3 className="font-serif text-xl font-semibold text-[#1C1917] leading-snug">
                        {art.title}
                      </h3>
                      <p className="text-sm text-[#635E56] line-clamp-1">{art.subtitle}</p>
                      {art.editorialNotes && (
                        <p className="text-xs text-[#635E56] italic border-l-2 border-[#C67A4B]/60 pl-2.5 py-0.5 mt-1">
                          Editor note: {art.editorialNotes}
                        </p>
                      )}
                    </div>

                    <div className="flex items-center gap-2 shrink-0">
                      <button
                        type="button"
                        onClick={() => handleLoadForEdit(art)}
                        className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full border border-[#DCD4C6] hover:border-[#2F5A45] text-[12.5px] font-medium text-[#1C1917] transition-colors"
                      >
                        <Edit3 className="w-3.5 h-3.5 text-[#635E56]" />
                        Edit
                      </button>
                      <button
                        type="button"
                        onClick={() => handleTogglePublish(art)}
                        className="px-3 py-1.5 rounded-full border border-[#DCD4C6] hover:border-[#2F5A45] text-[12.5px] text-[#4A463F] transition-colors"
                      >
                        {isLive
                          ? "Unpublish"
                          : currentUser.role === "admin"
                          ? "Publish"
                          : art.status === "pending_review"
                          ? "Resubmit"
                          : "Submit for review"}
                      </button>
                      {confirming ? (
                        <div className="inline-flex items-center gap-1">
                          <button
                            type="button"
                            onClick={() => {
                              onDeleteArticle(art.id);
                              setConfirmDeleteArticleId(null);
                              flashNotice("ok", "Essay removed.");
                            }}
                            className="px-3 py-1.5 rounded-full bg-[#8B3A2E] text-white text-[12px] font-medium"
                          >
                            Confirm
                          </button>
                          <button
                            type="button"
                            onClick={() => setConfirmDeleteArticleId(null)}
                            className="px-2 py-1.5 text-[12px] text-[#635E56]"
                          >
                            Cancel
                          </button>
                        </div>
                      ) : (
                        <button
                          type="button"
                          onClick={() => setConfirmDeleteArticleId(art.id)}
                          aria-label="Delete essay"
                          className="p-1.5 rounded-full text-[#8A8378] hover:text-[#8B3A2E] transition-colors"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </section>
      )}

      {/* QUESTIONS TAB */}
      {activeTab === "questions" && (
        <section className="pt-8 space-y-5">
          {sortedQuestions.length === 0 ? (
            <div className="py-16 text-center border border-dashed border-[#DFD8CC] rounded-md bg-white/60">
              <p className="font-serif text-2xl text-[#1C1917]">No reader questions yet</p>
              <p className="text-sm text-[#635E56] mt-1.5">
                When supporters send a question from the Q&A page, it will appear here.
              </p>
            </div>
          ) : (
            sortedQuestions.map((q) => {
              const draft = getReplyState(q);
              const confirming = confirmDeleteQuestionId === q.id;
              return (
                <div
                  key={q.id}
                  className="bg-white border border-[#E6E0D6] rounded-md p-6 space-y-4"
                >
                  <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-2">
                    <div className="space-y-1">
                      <p className="text-[12px] text-[#635E56] tabular-nums">
                        <span
                          className={
                            q.status === "answered"
                              ? "text-[#2F5A45] font-medium"
                              : "text-[#7D6639] font-medium"
                          }
                        >
                          {q.status === "answered" ? "Answered" : "Open"}
                        </span>
                        {q.isPriority && (
                          <>
                            <span className="mx-2 text-[#C8C0B2]">·</span>
                            <span className="text-[#2F5A45]">Supporter priority</span>
                          </>
                        )}
                        <span className="mx-2 text-[#C8C0B2]">·</span>
                        {q.authorName}
                        <span className="mx-2 text-[#C8C0B2]">·</span>
                        {q.createdAt}
                        <span className="mx-2 text-[#C8C0B2]">·</span>
                        {q.upvotes} upvotes
                      </p>
                      <h3 className="font-serif text-xl font-semibold text-[#1C1917] leading-snug">
                        {q.question}
                      </h3>
                      {q.articleTitle && (
                        <p className="text-xs text-[#635E56]">
                          Related essay: <span className="italic">{q.articleTitle}</span>
                        </p>
                      )}
                    </div>

                    {confirming ? (
                      <div className="flex items-center gap-1.5 shrink-0">
                        <button
                          type="button"
                          onClick={() => {
                            onDeleteQuestion(q.id);
                            setConfirmDeleteQuestionId(null);
                            flashNotice("ok", "Question removed.");
                          }}
                          className="px-3 py-1 rounded-full bg-[#8B3A2E] text-white text-[12px] font-medium"
                        >
                          Confirm
                        </button>
                        <button
                          type="button"
                          onClick={() => setConfirmDeleteQuestionId(null)}
                          className="px-2 py-1 text-[12px] text-[#635E56]"
                        >
                          Cancel
                        </button>
                      </div>
                    ) : (
                      <button
                        type="button"
                        onClick={() => setConfirmDeleteQuestionId(q.id)}
                        aria-label="Delete question"
                        className="p-1.5 text-[#8A8378] hover:text-[#8B3A2E] transition-colors shrink-0 self-start"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    )}
                  </div>

                  <div className="space-y-3 pt-2 border-t border-[#F0EAE0]">
                    <textarea
                      value={draft.text}
                      onChange={(e) => updateReplyState(q, { text: e.target.value })}
                      rows={3}
                      placeholder="Write a thoughtful, direct reply..."
                      className="w-full px-3.5 py-2.5 rounded-md bg-[#FAF8F4] border border-[#DCD4C6] text-sm text-[#1C1917] placeholder-[#9B9387] focus:outline-none focus:border-[#2F5A45] transition-colors"
                    />
                    <div className="flex flex-wrap items-center justify-between gap-3">
                      <label className="inline-flex items-center gap-2 text-[13px] text-[#524E47] cursor-pointer select-none">
                        <input
                          type="checkbox"
                          checked={draft.isPublic}
                          onChange={(e) => updateReplyState(q, { isPublic: e.target.checked })}
                          className="rounded border-[#C8C0B2] text-[#2F5A45] focus:ring-[#2F5A45]"
                        />
                        Show publicly on the Q&A page
                      </label>
                      <button
                        type="button"
                        onClick={() => handleSaveReply(q)}
                        className="px-4 py-2 rounded-full bg-[#2F5A45] hover:bg-[#254937] text-[#FAF8F4] text-[13px] font-medium transition-colors"
                      >
                        {q.status === "answered" ? "Update reply" : "Publish reply"}
                      </button>
                    </div>
                  </div>
                </div>
              );
            })
          )}
        </section>
      )}

      {/* TIPS TAB */}
      {activeTab === "tips" && (
        <section className="pt-8 space-y-6">
          <div className="bg-[#F3EFE7] border border-[#E6E0D6] rounded-md p-6 flex flex-col sm:flex-row sm:items-baseline justify-between gap-2">
            <div>
              <p className="text-[12.5px] font-medium text-[#2F5A45]">Voluntary backing (local preview)</p>
              <p className="text-sm text-[#635E56] mt-0.5">
                Every essay remains forever free. Tips reflect reader encouragement recorded locally.
              </p>
            </div>
            <p className="font-serif text-3xl font-semibold text-[#1C1917] tabular-nums shrink-0">
              ${totalTipsAmount.toFixed(2)}
            </p>
          </div>

          {tips.length === 0 ? (
            <div className="py-14 text-center border border-dashed border-[#DFD8CC] rounded-md bg-white/60">
              <p className="font-serif text-2xl text-[#1C1917]">No tips recorded yet</p>
              <p className="text-sm text-[#635E56] mt-1.5">
                One-time tips submitted from the Support page will appear here quietly.
              </p>
            </div>
          ) : (
            <div className="divide-y divide-[#E6E0D6] border border-[#E6E0D6] rounded-md bg-white">
              {tips.map((tip) => (
                <div key={tip.id} className="p-5 sm:p-6 flex flex-col sm:flex-row sm:items-start justify-between gap-3">
                  <div className="space-y-1">
                    <p className="text-[13px] font-medium text-[#1C1917]">
                      {tip.supporterName}
                      <span className="mx-2 font-normal text-[#C8C0B2]">·</span>
                      <span className="font-normal text-[#635E56]">{tip.createdAt}</span>
                    </p>
                    {tip.message && (
                      <p className="font-serif text-[17px] text-[#4A463F] leading-relaxed">
                        “{tip.message}”
                      </p>
                    )}
                  </div>
                  <span className="font-serif text-xl font-semibold text-[#2F5A45] tabular-nums shrink-0">
                    ${tip.amount.toFixed(2)}
                  </span>
                </div>
              ))}
            </div>
          )}
        </section>
      )}
    </div>
  );
}
