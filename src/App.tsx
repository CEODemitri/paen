import { useState, useEffect, MouseEvent } from "react";
import "./App.css";
import EditorialHeader, { PrimaryView } from "./components/EditorialHeader";
import AdminPortal from "./components/AdminPortal";
import AuthorPortal from "./components/AuthorPortal";
import AuthModal from "./components/AuthModal";
import MasonryGallery from "./components/MasonryGallery";
import ArticleDetail from "./components/ArticleDetail";
import VideoBroadcast from "./components/VideoBroadcast";
import ShopView from "./components/ShopView";
import NotebookView from "./components/NotebookView";
import QandAView from "./components/QandAView";
import SupportView from "./components/SupportView";
import Footer, { FooterTarget, SkyMode } from "./components/ui/Footer";
import {
  Article,
  Video,
  Comment,
  ReadingTheme,
  TextSize,
  Category,
  User,
  Highlight,
  HighlightColor,
  Question,
  SupportTip,
} from "./types";
import {
  loadArticles,
  saveArticles,
  loadVideos,
  loadComments,
  saveComments,
  loadBookmarks,
  saveBookmarks,
  loadHighlights,
  saveHighlights,
  FREE_HIGHLIGHT_LIMIT,
  loadQuestions,
  saveQuestions,
  loadTips,
  saveTips,
  isUserSupporter,
  updateUserSupporterTier,
  loadSiteSettings,
  SiteSettings,
  getCurrentUser,
  setCurrentUser as persistCurrentUser,
  logoutUser as persistLogoutUser,
} from "./lib/db";
import { Search, X } from "lucide-react";

const CATEGORY_TABS: { label: string; value: Category | "all" }[] = [
  { label: "All", value: "all" },
  { label: "Science", value: "science" },
  { label: "Technology", value: "tech" },
  { label: "Society", value: "politics" },
  { label: "Culture", value: "culture" },
  { label: "Economics", value: "finance" },
];

function App() {
  const [articles, setArticlesState] = useState<Article[]>([]);
  const [videos, setVideosState] = useState<Video[]>([]);
  const [comments, setCommentsState] = useState<Comment[]>([]);
  const [bookmarks, setBookmarksState] = useState<string[]>([]);
  const [highlights, setHighlightsState] = useState<Highlight[]>([]);
  const [questions, setQuestionsState] = useState<Question[]>([]);
  const [tips, setTipsState] = useState<SupportTip[]>([]);
  const [currentUser, setCurrentUserState] = useState<User | null>(null);
  const [siteSettings, setSiteSettings] = useState<SiteSettings>(loadSiteSettings);

  // Navigation / UI State
  const [activeView, setActiveView] = useState<PrimaryView>("journal");
  const [currentCategory, setCategory] = useState<Category | "all">("all");
  const [isShopOpen, setIsShopOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [activeArticle, setActiveArticle] = useState<Article | null>(null);
  const [isAdminMode, setIsAdminMode] = useState(false);
  const [isAuthorMode, setIsAuthorMode] = useState(false);
  const [isAuthModalOpen, setIsAuthModalOpen] = useState(false);
  const [isGalleryFocused, setIsGalleryFocused] = useState(false);

  // Time-of-day sky mode shared between footer and entire page
  const [clockDate, setClockDate] = useState<Date>(() => new Date());
  const [skyOverride, setSkyOverride] = useState<SkyMode | null>(null);
  const skyMode: SkyMode =
    skyOverride ?? (clockDate.getHours() >= 6 && clockDate.getHours() < 19 ? "day" : "night");

  // Reader Preferences (preserved across articles)
  const [readingTheme, setReadingTheme] = useState<ReadingTheme>(() =>
    skyMode === "night" ? "high-contrast" : "standard"
  );
  const [textSize, setTextSize] = useState<TextSize>("base");

  useEffect(() => {
    const id = window.setInterval(() => setClockDate(new Date()), 60_000);
    return () => window.clearInterval(id);
  }, []);

  useEffect(() => {
    document.documentElement.classList.toggle("dark", skyMode === "night");
    setReadingTheme(skyMode === "night" ? "high-contrast" : "standard");
    return () => {
      document.documentElement.classList.remove("dark");
    };
  }, [skyMode]);

  const handleToggleSky = () => {
    setSkyOverride((prev) => {
      const current: SkyMode =
        prev ?? (clockDate.getHours() >= 6 && clockDate.getHours() < 19 ? "day" : "night");
      return current === "day" ? "night" : "day";
    });
  };

  const isSupporter = isUserSupporter(currentUser);
  const canOpenWriterDesk =
    Boolean(currentUser) &&
    (currentUser?.role === "admin" ||
      (currentUser?.role === "author" && currentUser?.status === "approved"));

  useEffect(() => {
    const refreshAllData = () => {
      setArticlesState(loadArticles());
      setVideosState(loadVideos());
      setCommentsState(loadComments());
      setBookmarksState(loadBookmarks());
      setHighlightsState(loadHighlights());
      setQuestionsState(loadQuestions());
      setTipsState(loadTips());
      setCurrentUserState(getCurrentUser());
      setSiteSettings(loadSiteSettings());
    };

    refreshAllData();

    const handleSync = () => refreshAllData();

    const handleCustomNavigate = (e: Event) => {
      const customEvt = e as CustomEvent<string>;
      if (customEvt.detail === "shop") {
        setIsShopOpen(true);
        setActiveArticle(null);
        setIsAdminMode(false);
        setIsAuthorMode(false);
        window.scrollTo({ top: 0, behavior: "smooth" });
      }
    };

    window.addEventListener("paen_data_sync", handleSync);
    window.addEventListener("storage", handleSync);
    window.addEventListener("paen_navigate", handleCustomNavigate);

    return () => {
      window.removeEventListener("paen_data_sync", handleSync);
      window.removeEventListener("storage", handleSync);
      window.removeEventListener("paen_navigate", handleCustomNavigate);
    };
  }, []);

  const navigateToView = (view: PrimaryView) => {
    setActiveView(view);
    if (view === "journal") setCategory("all");
    setActiveArticle(null);
    setIsAdminMode(false);
    setIsAuthorMode(false);
    setIsShopOpen(false);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const handleLoginSuccess = (user: User) => {
    setCurrentUserState(user);
    persistCurrentUser(user);
    if (user.role === "admin") {
      setIsAdminMode(true);
      setIsAuthorMode(false);
    } else if (user.role === "author" && user.status === "approved") {
      setIsAuthorMode(true);
      setIsAdminMode(false);
    }
  };

  const handleLogout = () => {
    persistLogoutUser();
    setCurrentUserState(null);
    setIsAdminMode(false);
    setIsAuthorMode(false);
  };

  const handleAuthorSaveArticle = (article: Article) => {
    const existingIndex = articles.findIndex((a) => a.id === article.id);
    const updated =
      existingIndex >= 0
        ? articles.map((a) => (a.id === article.id ? article : a))
        : [article, ...articles];
    setArticlesState(updated);
    saveArticles(updated);
  };

  const handleAuthorDeleteArticle = (id: string) => {
    const updated = articles.filter((a) => a.id !== id);
    setArticlesState(updated);
    saveArticles(updated);
    if (activeArticle?.id === id) {
      setActiveArticle(null);
    }
  };

  const handleBookmarkToggle = (id: string, e?: MouseEvent) => {
    if (e) e.stopPropagation();
    const updated = bookmarks.includes(id)
      ? bookmarks.filter((bId) => bId !== id)
      : [...bookmarks, id];
    setBookmarksState(updated);
    saveBookmarks(updated);
  };

  const handleAddComment = (articleId: string, text: string) => {
    const authorName = currentUser ? currentUser.name : "Reader";
    const newComment: Comment = {
      id: `com-${Date.now()}`,
      articleId,
      author: authorName,
      date: new Date().toLocaleDateString("en-US", {
        month: "long",
        day: "numeric",
        year: "numeric",
      }),
      text,
      isSupporter,
    };
    const updated = [newComment, ...comments];
    setCommentsState(updated);
    saveComments(updated);
  };

  // Highlights & Margin Notes
  const handleSaveHighlight = (
    article: Article,
    quote: string,
    color: HighlightColor,
    note?: string
  ): boolean => {
    if (!isSupporter && highlights.length >= FREE_HIGHLIGHT_LIMIT) {
      return false;
    }
    const today = new Date().toLocaleDateString("en-US", {
      month: "long",
      day: "numeric",
      year: "numeric",
    });
    const newHighlight: Highlight = {
      id: `hl-${Date.now()}`,
      articleId: article.id,
      articleTitle: article.title,
      userId: currentUser?.id || "guest",
      quote: quote.trim(),
      note: note?.trim() || undefined,
      color,
      createdAt: today,
      updatedAt: today,
    };
    const updated = [newHighlight, ...highlights];
    setHighlightsState(updated);
    saveHighlights(updated);
    return true;
  };

  const handleUpdateHighlight = (
    id: string,
    updates: { note?: string; color?: HighlightColor }
  ) => {
    const today = new Date().toLocaleDateString("en-US", {
      month: "long",
      day: "numeric",
      year: "numeric",
    });
    const updated = highlights.map((h) =>
      h.id === id
        ? {
            ...h,
            ...(updates.note !== undefined ? { note: updates.note.trim() || undefined } : {}),
            ...(updates.color !== undefined ? { color: updates.color } : {}),
            updatedAt: today,
          }
        : h
    );
    setHighlightsState(updated);
    saveHighlights(updated);
  };

  const handleDeleteHighlight = (id: string) => {
    const updated = highlights.filter((h) => h.id !== id);
    setHighlightsState(updated);
    saveHighlights(updated);
  };

  // Direct Reader Q&A
  const handleSubmitQuestion = (questionText: string, articleId?: string) => {
    const linked = articleId ? articles.find((a) => a.id === articleId) : undefined;
    const authorId = currentUser?.id || "guest";
    const newQuestion: Question = {
      id: `q-${Date.now()}`,
      authorName: currentUser?.name || "Reader",
      authorId,
      articleId: linked?.id,
      articleTitle: linked?.title,
      question: questionText.trim(),
      status: "open",
      isPublic: true,
      isPriority: isSupporter,
      upvotes: 1,
      upvotedBy: [authorId],
      createdAt: new Date().toLocaleDateString("en-US", {
        month: "long",
        day: "numeric",
        year: "numeric",
      }),
    };
    const updated = [newQuestion, ...questions];
    setQuestionsState(updated);
    saveQuestions(updated);
  };

  const handleToggleUpvote = (questionId: string) => {
    const voterId = currentUser?.id || "guest";
    const updated = questions.map((q) => {
      if (q.id !== questionId) return q;
      const already = q.upvotedBy.includes(voterId);
      return {
        ...q,
        upvotes: Math.max(0, q.upvotes + (already ? -1 : 1)),
        upvotedBy: already
          ? q.upvotedBy.filter((id) => id !== voterId)
          : [...q.upvotedBy, voterId],
      };
    });
    setQuestionsState(updated);
    saveQuestions(updated);
  };

  const handleAnswerQuestion = (id: string, answer: string, isPublic: boolean) => {
    const today = new Date().toLocaleDateString("en-US", {
      month: "long",
      day: "numeric",
      year: "numeric",
    });
    const updated = questions.map((q) =>
      q.id === id
        ? {
            ...q,
            answer,
            isPublic,
            status: "answered" as const,
            answeredAt: today,
          }
        : q
    );
    setQuestionsState(updated);
    saveQuestions(updated);
  };

  const handleDeleteQuestion = (id: string) => {
    const updated = questions.filter((q) => q.id !== id);
    setQuestionsState(updated);
    saveQuestions(updated);
  };

  // Supporter Membership & Voluntary Tips (Local Preview Mode)
  const handleActivateSupporter = () => {
    if (!currentUser) {
      setIsAuthModalOpen(true);
      return;
    }
    const updatedUser = updateUserSupporterTier(currentUser, "supporter");
    setCurrentUserState(updatedUser);
  };

  const handleCancelSupporter = () => {
    if (!currentUser) return;
    const updatedUser = updateUserSupporterTier(currentUser, "free");
    setCurrentUserState(updatedUser);
  };

  const handleSendTip = (amount: number, message?: string) => {
    const newTip: SupportTip = {
      id: `tip-${Date.now()}`,
      supporterName: currentUser?.name || "Kind Reader",
      userId: currentUser?.id,
      amount,
      message: message?.trim() || undefined,
      createdAt: new Date().toLocaleDateString("en-US", {
        month: "long",
        day: "numeric",
        year: "numeric",
      }),
    };
    const updated = [newTip, ...tips];
    setTipsState(updated);
    saveTips(updated);
  };

  const handleSelectArticle = (art: Article) => {
    setActiveArticle(art);
    setIsAuthorMode(false);
    setIsAdminMode(false);
    setIsShopOpen(false);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const handleFooterNavigate = (target: FooterTarget) => {
    setActiveArticle(null);
    setIsAdminMode(false);
    setIsAuthorMode(false);
    if (target === "shop") {
      setIsShopOpen(true);
    } else {
      setIsShopOpen(false);
      setActiveView(target);
      if (target === "journal") setCategory("all");
    }
  };

  const liveArticles = articles.filter((art) => art.status === "published" || !art.status);

  const filteredArticles = liveArticles.filter((art) => {
    if (currentCategory !== "all" && art.category !== currentCategory) return false;

    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase();
      return (
        art.title.toLowerCase().includes(q) ||
        art.subtitle.toLowerCase().includes(q) ||
        art.content.toLowerCase().includes(q) ||
        art.author.toLowerCase().includes(q)
      );
    }
    return true;
  });

  const showCuratedDecor =
    activeView === "journal" &&
    currentCategory === "all" &&
    !searchQuery.trim() &&
    filteredArticles.length > 0;

  const themeStyles: Record<ReadingTheme, string> = {
    standard: "bg-[#FAF8F4] text-[#1C1917]",
    "editorial-sepia": "bg-[#F4EAD5] text-[#3B2F22]",
    "high-contrast": "bg-[#0C1422] text-[#EDF2F8]",
  };

  return (
    <div
      id="root-app-container"
      className={`min-h-screen w-full overflow-x-hidden flex flex-col font-sans transition-colors duration-700 ${
        activeArticle
          ? themeStyles[readingTheme]
          : "bg-[#FAF8F4] text-[#1C1917] dark:bg-[#0C1422] dark:text-[#EDF2F8]"
      }`}
    >
      {/* Standalone Admin Portal */}
      {isAdminMode ? (
        <main className="flex-grow">
          <AdminPortal
            articles={articles}
            onUpdateArticle={handleAuthorSaveArticle}
            onDeleteArticle={handleAuthorDeleteArticle}
            onExit={() => {
              setIsAdminMode(false);
              window.scrollTo({ top: 0, behavior: "smooth" });
            }}
          />
        </main>
      ) : isShopOpen ? (
        /* Standalone Shop Page */
        <main className="flex-grow">
          <ShopView
            onBack={() => {
              setIsShopOpen(false);
              window.scrollTo({ top: 0, behavior: "smooth" });
            }}
          />
        </main>
      ) : (
        <>
          <div
            className={`sticky top-0 z-40 transition-opacity duration-700 ${
              isGalleryFocused && !activeArticle ? "opacity-[0.06] pointer-events-none" : "opacity-100"
            }`}
          >
            <EditorialHeader
              activeView={activeView}
              onNavigateView={navigateToView}
              onAdminToggle={() => {
                setIsAdminMode(true);
                setIsAuthorMode(false);
                setActiveArticle(null);
                setIsShopOpen(false);
                window.scrollTo({ top: 0, behavior: "smooth" });
              }}
              isAdminMode={isAdminMode}
              onOpenAuth={() => setIsAuthModalOpen(true)}
              currentUser={currentUser}
              onLogout={handleLogout}
              onOpenAuthorDesk={() => {
                setIsAuthorMode((prev) => !prev);
                setIsAdminMode(false);
                setActiveArticle(null);
                setIsShopOpen(false);
                window.scrollTo({ top: 0, behavior: "smooth" });
              }}
              isAuthorMode={isAuthorMode}
              isShopMode={isShopOpen}
              skyMode={skyMode}
              clockDate={clockDate}
              isManualOverride={skyOverride !== null}
              onToggleSky={handleToggleSky}
              onResetToClock={() => setSkyOverride(null)}
            />
          </div>

          {isAuthorMode && currentUser && canOpenWriterDesk ? (
            <main className="flex-grow">
              <AuthorPortal
                currentUser={currentUser}
                articles={articles}
                questions={questions}
                tips={tips}
                onSaveArticle={handleAuthorSaveArticle}
                onDeleteArticle={handleAuthorDeleteArticle}
                onAnswerQuestion={handleAnswerQuestion}
                onDeleteQuestion={handleDeleteQuestion}
                onExit={() => {
                  setIsAuthorMode(false);
                  window.scrollTo({ top: 0, behavior: "smooth" });
                }}
              />
            </main>
          ) : activeArticle ? (
            <main className="flex-grow">
              <ArticleDetail
                article={activeArticle}
                comments={comments.filter((c) => c.articleId === activeArticle.id)}
                onAddComment={(text) => handleAddComment(activeArticle.id, text)}
                isBookmarked={bookmarks.includes(activeArticle.id)}
                onBookmarkToggle={() => handleBookmarkToggle(activeArticle.id)}
                onBack={() => {
                  setActiveArticle(null);
                  window.scrollTo({ top: 0, behavior: "smooth" });
                }}
                readingTheme={readingTheme}
                textSize={textSize}
                onSetReadingTheme={setReadingTheme}
                onSetTextSize={setTextSize}
                highlights={highlights}
                totalHighlightsCount={highlights.length}
                isSupporter={isSupporter}
                onSaveHighlight={(quote, color, note) =>
                  handleSaveHighlight(activeArticle, quote, color, note)
                }
                onUpdateHighlight={handleUpdateHighlight}
                onDeleteHighlight={handleDeleteHighlight}
                onNavigateSupport={() => navigateToView("support")}
                onNavigateNotebook={() => navigateToView("notebook")}
              />
            </main>
          ) : activeView === "notebook" ? (
            <main className="flex-grow">
              <NotebookView
                articles={liveArticles}
                bookmarks={bookmarks}
                highlights={highlights}
                isSupporter={isSupporter}
                onBookmarkToggle={handleBookmarkToggle}
                onSelectArticle={handleSelectArticle}
                onUpdateHighlight={handleUpdateHighlight}
                onDeleteHighlight={handleDeleteHighlight}
                onNavigateSupport={() => navigateToView("support")}
                onBrowseJournal={() => navigateToView("journal")}
              />
            </main>
          ) : activeView === "qa" ? (
            <main className="flex-grow">
              <QandAView
                questions={questions}
                articles={liveArticles}
                currentUser={currentUser}
                isSupporter={isSupporter}
                onSubmitQuestion={handleSubmitQuestion}
                onToggleUpvote={handleToggleUpvote}
                onOpenAuth={() => setIsAuthModalOpen(true)}
                onNavigateSupport={() => navigateToView("support")}
                onSelectArticle={handleSelectArticle}
              />
            </main>
          ) : activeView === "support" ? (
            <main className="flex-grow">
              <SupportView
                currentUser={currentUser}
                isSupporter={isSupporter}
                onActivateSupporter={handleActivateSupporter}
                onCancelSupporter={handleCancelSupporter}
                onSendTip={handleSendTip}
                onOpenAuth={() => setIsAuthModalOpen(true)}
              />
            </main>
          ) : activeView === "videos" ? (
            <main className="flex-grow py-12">
              <VideoBroadcast videos={videos} />
            </main>
          ) : (
            <main className="flex-grow w-full">
              {/* Calm Mobile-First Journalist Masthead (above the masonry wall) */}
              {currentCategory === "all" && !searchQuery.trim() && (
                <section
                  className={`relative w-full border-b border-[#E6E0D6] dark:border-[#203049] overflow-hidden transition-[opacity,border-color] duration-700 ${
                    isGalleryFocused ? "opacity-[0.06] pointer-events-none" : "opacity-100"
                  }`}
                >
                  {siteSettings.heroVideoUrl && (
                    <div className="absolute inset-0 pointer-events-none">
                      <video
                        key={siteSettings.heroVideoUrl}
                        src={siteSettings.heroVideoUrl}
                        autoPlay
                        muted
                        loop
                        playsInline
                        className="w-full h-full object-cover opacity-[0.12] dark:opacity-[0.18]"
                      />
                      <div className="absolute inset-0 bg-gradient-to-b from-[#FAF8F4]/75 via-[#FAF8F4]/85 to-[#FAF8F4] dark:from-[#0C1422]/75 dark:via-[#0C1422]/90 dark:to-[#0C1422]" />
                    </div>
                  )}

                  <div className="relative z-10 max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 py-9 sm:py-14 text-center">
                    <p className="text-[12px] sm:text-[12.5px] font-medium tracking-wide text-[#2F5A45] dark:text-[#8CB5F0] mb-2">
                      {siteSettings.volumeNumber || "Volume 1"}
                      <span className="mx-2 text-[#B8B0A2] dark:text-[#4C6282]" aria-hidden="true">·</span>
                      {siteSettings.issueEdition || "Wisdom & Grounded Knowledge"}
                    </p>
                    <h1 className="font-serif text-[2.15rem] sm:text-5xl lg:text-[3.35rem] font-semibold text-[#1C1917] dark:text-[#EDF2F8] leading-[1.08] tracking-tight text-balance">
                      A calmer place for wisdom and clear thinking.
                    </h1>
                    <p className="mt-3 text-[14.5px] sm:text-base text-[#5B564F] dark:text-[#A4B4CB] leading-relaxed max-w-lg mx-auto font-normal">
                      Independent long-form essays on science, technology, society, and everyday life — always free to read.
                    </p>
                  </div>
                </section>
              )}

              <div className="max-w-7xl mx-auto px-3 sm:px-6 lg:px-8 py-6 sm:py-10 space-y-6 sm:space-y-8">
                {/* Quiet Topic Filter & Search Strip */}
                <div
                  className={`flex flex-col md:flex-row md:items-center justify-between gap-3 sm:gap-4 transition-opacity duration-700 ${
                    isGalleryFocused ? "opacity-[0.06] pointer-events-none" : "opacity-100"
                  }`}
                >
                  <div className="flex items-center gap-x-5 overflow-x-auto no-scrollbar pb-1 -mx-1 px-1">
                    {CATEGORY_TABS.map((tab) => {
                      const isActive = currentCategory === tab.value;
                      return (
                        <button
                          key={tab.value}
                          onClick={() => setCategory(tab.value)}
                          className={`text-[14px] min-h-[40px] px-0.5 pb-1 border-b-[1.5px] transition-colors whitespace-nowrap shrink-0 flex items-center ${
                            isActive
                              ? "border-[#2F5A45] text-[#1C1917] dark:border-[#8CB5F0] dark:text-[#EDF2F8] font-medium"
                              : "border-transparent text-[#635E56] hover:text-[#1C1917] dark:text-[#9CB0CA] dark:hover:text-[#EDF2F8]"
                          }`}
                        >
                          {tab.label}
                        </button>
                      );
                    })}
                  </div>

                  <div className="relative w-full md:w-64 shrink-0">
                    <Search className="w-4 h-4 text-[#8A8378] dark:text-[#7E94B2] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                    <input
                      id="frontpage-search-input"
                      type="text"
                      value={searchQuery}
                      onChange={(e) => setSearchQuery(e.target.value)}
                      placeholder="Search essays..."
                      className="w-full min-h-[42px] pl-9 pr-9 py-2 rounded-full bg-white dark:bg-[#121C2E] border border-[#DFD8CC] dark:border-[#24344E] text-sm text-[#1C1917] dark:text-[#EDF2F8] placeholder-[#8E877D] dark:placeholder-[#7A8EA9] focus:outline-none focus:border-[#2F5A45] dark:focus:border-[#8CB5F0] transition-colors"
                    />
                    {searchQuery && (
                      <button
                        onClick={() => setSearchQuery("")}
                        aria-label="Clear search"
                        className="absolute right-2 top-1/2 -translate-y-1/2 min-w-[32px] min-h-[32px] flex items-center justify-center text-[#8A8378] hover:text-[#1C1917] dark:text-[#9CB0CA] dark:hover:text-[#EDF2F8]"
                      >
                        <X className="w-3.5 h-3.5" />
                      </button>
                    )}
                  </div>
                </div>

                {/* Subtle interaction note */}
                {showCuratedDecor && (
                  <p
                    className={`text-[12px] sm:text-[12.5px] text-[#7A7368] dark:text-[#8CA0BC] text-center sm:text-left transition-opacity duration-700 ${
                      isGalleryFocused ? "opacity-0" : "opacity-100"
                    }`}
                  >
                    Tap any photograph to read, or press and hold to reveal and step inside.
                  </p>
                )}

                {/* Pinterest-Style Editorial Masonry Grid */}
                <section id="wire-releases-section">
                  {filteredArticles.length === 0 ? (
                    <div className="text-center py-16 border border-dashed border-[#DFD8CC] dark:border-[#24344E] rounded-xl bg-white/50 dark:bg-[#121C2E]/60">
                      <h3 className="font-serif text-2xl font-semibold text-[#1C1917] dark:text-[#EDF2F8]">
                        No essays found
                      </h3>
                      <p className="text-sm text-[#635E56] dark:text-[#A4B4CB] mt-2 max-w-md mx-auto">
                        Try another topic or clear your search to explore all essays.
                      </p>
                      <button
                        onClick={() => {
                          setCategory("all");
                          setSearchQuery("");
                        }}
                        className="mt-5 px-5 py-2.5 min-h-[44px] rounded-full bg-[#2F5A45] hover:bg-[#254937] text-[#FAF8F4] dark:bg-[#8CB5F0] dark:hover:bg-[#A6C7F5] dark:text-[#0C1422] text-sm font-medium transition-colors"
                      >
                        Browse all essays
                      </button>
                    </div>
                  ) : (
                    <MasonryGallery
                      articles={filteredArticles}
                      showDecor={showCuratedDecor}
                      onSelectArticle={handleSelectArticle}
                      onFocusStageChange={setIsGalleryFocused}
                    />
                  )}
                </section>
              </div>
            </main>
          )}
        </>
      )}

      {!isAdminMode && (
        <div
          className={`transition-opacity duration-700 ${
            isGalleryFocused && !activeArticle ? "opacity-[0.06] pointer-events-none" : "opacity-100"
          }`}
        >
          <Footer
            onNavigate={handleFooterNavigate}
            skyMode={skyMode}
            clockDate={clockDate}
            isManualOverride={skyOverride !== null}
            onToggleSky={handleToggleSky}
            onResetToClock={() => setSkyOverride(null)}
          />
        </div>
      )}

      <AuthModal
        isOpen={isAuthModalOpen}
        onClose={() => setIsAuthModalOpen(false)}
        onLoginSuccess={handleLoginSuccess}
      />
    </div>
  );
}

export default App;
