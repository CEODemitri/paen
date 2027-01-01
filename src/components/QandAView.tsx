import React, { useMemo, useState } from "react";
import { Article, Question, User } from "../types";
import { ArrowUp, Check, Send } from "lucide-react";

interface QandAViewProps {
  questions: Question[];
  articles: Article[];
  currentUser: User | null;
  isSupporter: boolean;
  onSubmitQuestion: (question: string, articleId?: string) => void;
  onToggleUpvote: (questionId: string) => void;
  onOpenAuth: () => void;
  onNavigateSupport: () => void;
  onSelectArticle: (article: Article) => void;
}

export default function QandAView({
  questions,
  articles,
  currentUser,
  isSupporter,
  onSubmitQuestion,
  onToggleUpvote,
  onOpenAuth,
  onNavigateSupport,
  onSelectArticle,
}: QandAViewProps) {
  const [filter, setFilter] = useState<"all" | "answered" | "open">("all");
  const [questionText, setQuestionText] = useState("");
  const [linkedArticleId, setLinkedArticleId] = useState("");
  const [sentNotice, setSentNotice] = useState(false);

  const visibleQuestions = useMemo(() => {
    const publicOnly = questions.filter((q) => q.isPublic);
    const filtered = publicOnly.filter((q) => {
      if (filter === "answered") return q.status === "answered";
      if (filter === "open") return q.status === "open";
      return true;
    });
    return filtered.sort((a, b) => b.upvotes - a.upvotes);
  }, [questions, filter]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!questionText.trim()) return;
    onSubmitQuestion(questionText.trim(), linkedArticleId || undefined);
    setQuestionText("");
    setLinkedArticleId("");
    setSentNotice(true);
    setTimeout(() => setSentNotice(false), 3500);
  };

  const voterId = currentUser?.id || "guest";

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-12 sm:py-16">
      <div className="pb-8 border-b border-[#E6E0D6] dark:border-[#22324A]">
        <p className="text-[12.5px] font-medium text-[#2F5A45] dark:text-[#8CB5F0] mb-2">Direct dialogue</p>
        <h1 className="font-serif text-4xl sm:text-5xl font-semibold text-[#1C1917] dark:text-[#EDF2F8] leading-tight">
          Reader Q&amp;A
        </h1>
        <p className="text-[15.5px] text-[#5B564F] dark:text-[#A4B4CB] mt-3 max-w-2xl leading-relaxed">
          Honest answers to the questions you ask—about our reporting, ideas worth investigating next, and living clearly in a noisy world. Reading every answer and upvoting questions is always free.
        </p>
      </div>

      {/* Ask a Question Box */}
      <div className="mt-10 p-6 sm:p-8 rounded-lg bg-white dark:bg-[#121C2E] border border-[#E6E0D6] dark:border-[#22324A]">
        <h2 className="font-serif text-2xl font-semibold text-[#1C1917] dark:text-[#EDF2F8] mb-1.5">
          Ask a direct question
        </h2>
        {isSupporter ? (
          <form onSubmit={handleSubmit} className="space-y-4 mt-4">
            <div>
              <label className="block text-xs font-medium text-[#635E56] dark:text-[#9CB0CA] mb-1.5">
                Your question
              </label>
              <textarea
                rows={3}
                required
                value={questionText}
                onChange={(e) => setQuestionText(e.target.value)}
                placeholder="What would you like explored in depth or answered directly?"
                className="w-full p-3.5 rounded-md bg-[#FAF8F4] dark:bg-[#0C1422] border border-[#DFD8CC] dark:border-[#24344E] text-sm text-[#1C1917] dark:text-[#EDF2F8] placeholder-[#8E877D] dark:placeholder-[#7A8EA9] focus:outline-none focus:border-[#2F5A45] dark:focus:border-[#8CB5F0]"
              />
            </div>

            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <select
                value={linkedArticleId}
                onChange={(e) => setLinkedArticleId(e.target.value)}
                className="px-3 py-2 rounded-md bg-[#FAF8F4] dark:bg-[#0C1422] border border-[#DFD8CC] dark:border-[#24344E] text-xs text-[#1C1917] dark:text-[#EDF2F8] focus:outline-none focus:border-[#2F5A45] dark:focus:border-[#8CB5F0] sm:max-w-xs"
              >
                <option value="">General question (optional essay link)</option>
                {articles.map((art) => (
                  <option key={art.id} value={art.id}>
                    Re: {art.title.length > 48 ? `${art.title.slice(0, 48)}…` : art.title}
                  </option>
                ))}
              </select>

              <button
                type="submit"
                className="inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-full bg-[#2F5A45] hover:bg-[#254937] text-[#FAF8F4] dark:bg-[#8CB5F0] dark:hover:bg-[#A6C7F5] dark:text-[#0C1422] text-sm font-medium transition-colors shrink-0"
              >
                <Send className="w-3.5 h-3.5" />
                Submit question
              </button>
            </div>

            {sentNotice && (
              <p className="text-xs text-[#2F5A45] dark:text-[#8CB5F0] font-medium inline-flex items-center gap-1.5">
                <Check className="w-3.5 h-3.5" /> Your question is in the queue for the next reply.
              </p>
            )}
          </form>
        ) : (
          <div className="mt-2 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <p className="text-sm text-[#5B564F] dark:text-[#A4B4CB] leading-relaxed max-w-xl">
              Anyone can read all answered questions and upvote open ones. Submitting new direct questions is a thank-you perk for Supporters ($1.99 or $2.99/mo).
            </p>
            <div className="flex items-center gap-2 shrink-0">
              {!currentUser && (
                <button
                  onClick={onOpenAuth}
                  className="px-4 py-2 rounded-full border border-[#DFD8CC] dark:border-[#263854] text-sm font-medium text-[#1C1917] dark:text-[#EDF2F8] hover:border-[#2F5A45] dark:hover:border-[#8CB5F0] transition-colors whitespace-nowrap"
                >
                  Sign In
                </button>
              )}
              <button
                onClick={onNavigateSupport}
                className="px-5 py-2 rounded-full bg-[#2F5A45] hover:bg-[#254937] text-[#FAF8F4] dark:bg-[#8CB5F0] dark:hover:bg-[#A6C7F5] dark:text-[#0C1422] text-sm font-medium transition-colors whitespace-nowrap"
              >
                Become a Supporter
              </button>
            </div>
          </div>
        )}
      </div>

      {/* Filter Tabs */}
      <div className="flex items-center gap-6 mt-12 mb-6 border-b border-[#E6E0D6] dark:border-[#22324A]">
        {(
          [
            { id: "all", label: "All questions" },
            { id: "answered", label: "Answered" },
            { id: "open", label: "Open" },
          ] as const
        ).map((item) => (
          <button
            key={item.id}
            onClick={() => setFilter(item.id)}
            className={`text-sm pb-3 border-b-[1.5px] -mb-px transition-colors whitespace-nowrap ${
              filter === item.id
                ? "border-[#2F5A45] text-[#1C1917] dark:border-[#8CB5F0] dark:text-[#EDF2F8] font-medium"
                : "border-transparent text-[#635E56] hover:text-[#1C1917] dark:text-[#9CB0CA] dark:hover:text-[#EDF2F8]"
            }`}
          >
            {item.label}
          </button>
        ))}
      </div>

      {/* Questions List */}
      {visibleQuestions.length === 0 ? (
        <div className="py-12 text-center text-sm text-[#635E56] dark:text-[#9CB0CA] font-serif italic">
          No questions in this view yet.
        </div>
      ) : (
        <div className="divide-y divide-[#E6E0D6] dark:divide-[#22324A]">
          {visibleQuestions.map((q) => {
            const hasUpvoted = q.upvotedBy?.includes(voterId);
            const linkedArticle = q.articleId
              ? articles.find((a) => a.id === q.articleId)
              : undefined;

            return (
              <article key={q.id} className="py-8 flex gap-4 sm:gap-6 items-start">
                {/* Upvote Control */}
                <button
                  onClick={() => onToggleUpvote(q.id)}
                  title={hasUpvoted ? "Remove upvote" : "Upvote this question"}
                  className={`flex flex-col items-center justify-center w-12 py-2 rounded-md border shrink-0 transition-colors ${
                    hasUpvoted
                      ? "bg-[#2F5A45]/10 border-[#2F5A45] text-[#2F5A45] dark:bg-[#8CB5F0]/15 dark:border-[#8CB5F0] dark:text-[#8CB5F0]"
                      : "bg-white border-[#E6E0D6] text-[#635E56] hover:border-[#2F5A45] dark:bg-[#121C2E] dark:border-[#22324A] dark:text-[#9CB0CA] dark:hover:border-[#8CB5F0]"
                  }`}
                >
                  <ArrowUp className="w-3.5 h-3.5" />
                  <span className="text-xs font-medium tabular-nums mt-0.5">{q.upvotes}</span>
                </button>

                <div className="flex-1 min-w-0 space-y-3">
                  <div className="text-xs text-[#635E56] dark:text-[#9CB0CA] flex flex-wrap items-center gap-x-2 gap-y-1">
                    <span className="font-medium text-[#1C1917] dark:text-[#EDF2F8]">{q.authorName}</span>
                    {q.isPriority && (
                      <>
                        <span aria-hidden="true">·</span>
                        <span className="text-[#2F5A45] dark:text-[#8CB5F0] font-medium">Supporter question</span>
                      </>
                    )}
                    <span aria-hidden="true">·</span>
                    <span className="tabular-nums">{q.createdAt}</span>
                    <span aria-hidden="true">·</span>
                    <span>{q.status === "answered" ? "Answered" : "Open"}</span>
                  </div>

                  <h3 className="font-serif text-xl sm:text-2xl font-semibold text-[#1C1917] dark:text-[#EDF2F8] leading-snug">
                    {q.question}
                  </h3>

                  {linkedArticle && (
                    <button
                      onClick={() => onSelectArticle(linkedArticle)}
                      className="text-xs text-[#2F5A45] dark:text-[#8CB5F0] hover:underline text-left"
                    >
                      Related essay: {linkedArticle.title}
                    </button>
                  )}

                  {q.answer ? (
                    <div className="mt-3 p-5 rounded-md bg-[#F3EFE7]/80 dark:bg-[#131F33] border border-[#E6E0D6] dark:border-[#22324A]">
                      <div className="text-xs font-medium text-[#2F5A45] dark:text-[#8CB5F0] mb-1.5">
                        Journalist’s reply{q.answeredAt ? ` · ${q.answeredAt}` : ""}
                      </div>
                      <p className="text-[15px] text-[#3C3833] dark:text-[#CFD9E8] leading-relaxed">{q.answer}</p>
                    </div>
                  ) : (
                    <p className="text-xs italic text-[#787166] dark:text-[#8CA0BC]">
                      Queued for an upcoming reply—upvote to help prioritize this question.
                    </p>
                  )}
                </div>
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
}
