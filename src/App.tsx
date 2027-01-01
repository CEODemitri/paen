import { useState, useEffect, MouseEvent } from "react";
import "./App.css";
import EditorialHeader from "./components/EditorialHeader";
import EditorialHero from "./components/EditorialHero";
import AdminPortal from "./components/AdminPortal";
import AuthorPortal from "./components/AuthorPortal";
import AuthModal from "./components/AuthModal";
import ArticleCard from "./components/ArticleCard";
import ArticleDetail from "./components/ArticleDetail";
import VideoBroadcast from "./components/VideoBroadcast";
import ShopView from "./components/ShopView";
import Footer from "./components/ui/Footer";
import { Article, Video, Comment, ReadingTheme, TextSize, Category, User } from "./types";
import {
  loadArticles,
  saveArticles,
  loadVideos,
  loadComments,
  saveComments,
  loadBookmarks,
  saveBookmarks,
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
  const [currentUser, setCurrentUserState] = useState<User | null>(null);
  const [siteSettings, setSiteSettings] = useState<SiteSettings>(loadSiteSettings);

  // Navigation / UI State
  const [currentCategory, setCategory] = useState<Category | "all" | "saved" | "videos">("all");
  const [isShopOpen, setIsShopOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [activeArticle, setActiveArticle] = useState<Article | null>(null);
  const [isAdminMode, setIsAdminMode] = useState(false);
  const [isAuthorMode, setIsAuthorMode] = useState(false);
  const [isAuthModalOpen, setIsAuthModalOpen] = useState(false);

  // Reader Preferences (preserved across articles)
  const [readingTheme, setReadingTheme] = useState<ReadingTheme>("standard");
  const [textSize, setTextSize] = useState<TextSize>("base");

  useEffect(() => {
    const refreshAllData = () => {
      setArticlesState(loadArticles());
      setVideosState(loadVideos());
      setCommentsState(loadComments());
      setBookmarksState(loadBookmarks());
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
    };
    const updated = [newComment, ...comments];
    setCommentsState(updated);
    saveComments(updated);
  };

  const handleSelectArticle = (art: Article) => {
    setActiveArticle(art);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const handleFooterNavigate = (target: "all" | "videos" | "saved" | "shop") => {
    setActiveArticle(null);
    setIsAdminMode(false);
    setIsAuthorMode(false);
    if (target === "shop") {
      setIsShopOpen(true);
    } else {
      setIsShopOpen(false);
      setCategory(target);
    }
  };

  const liveArticles = articles.filter((art) => art.status === "published" || !art.status);

  const filteredArticles = liveArticles.filter((art) => {
    if (currentCategory === "saved") {
      if (!bookmarks.includes(art.id)) return false;
    } else if (currentCategory !== "all" && currentCategory !== "videos") {
      if (art.category !== currentCategory) return false;
    }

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

  const showLeadHero = currentCategory === "all" && !searchQuery.trim() && filteredArticles.length > 0;
  const leadArticle = showLeadHero ? filteredArticles[0] : null;
  const gridArticles = showLeadHero ? filteredArticles.slice(1) : filteredArticles;

  const themeStyles: Record<ReadingTheme, string> = {
    standard: "bg-[#FAF8F4] text-[#1C1917]",
    "editorial-sepia": "bg-[#F4EAD5] text-[#3B2F22]",
    "high-contrast": "bg-[#111513] text-[#ECE8E0]",
  };

  return (
    <div
      id="root-app-container"
      className={`min-h-screen w-full flex flex-col font-sans transition-colors duration-300 ${
        activeArticle ? themeStyles[readingTheme] : "bg-[#FAF8F4] text-[#1C1917]"
      }`}
    >
      {/* Standalone Admin Portal */}
      {isAdminMode ? (
        <main className="flex-grow">
          <AdminPortal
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
          <EditorialHeader
            currentCategory={currentCategory}
            setCategory={(cat) => {
              setCategory(cat);
              setActiveArticle(null);
              setIsAdminMode(false);
              setIsAuthorMode(false);
              setIsShopOpen(false);
              window.scrollTo({ top: 0, behavior: "smooth" });
            }}
            bookmarksCount={bookmarks.length}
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
            }}
            isAuthorMode={isAuthorMode}
            onNavigateToShop={() => {
              setIsShopOpen(true);
              setActiveArticle(null);
              setIsAdminMode(false);
              setIsAuthorMode(false);
              window.scrollTo({ top: 0, behavior: "smooth" });
            }}
            isShopMode={isShopOpen}
          />

          {isAuthorMode && currentUser && currentUser.role === "author" ? (
            <main className="flex-grow">
              <AuthorPortal
                currentUser={currentUser}
                articles={articles}
                onSaveArticle={handleAuthorSaveArticle}
                onDeleteArticle={handleAuthorDeleteArticle}
                onExit={() => setIsAuthorMode(false)}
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
              />
            </main>
          ) : currentCategory === "videos" ? (
            <main className="flex-grow py-12">
              <VideoBroadcast videos={videos} />
            </main>
          ) : (
            <main className="flex-grow w-full">
              {/* Serene Welcome Masthead (only on home) */}
              {currentCategory === "all" && !searchQuery.trim() && (
                <section className="relative w-full border-b border-[#E6E0D6] overflow-hidden">
                  {/* Soft atmospheric looping background video controlled from Admin Desk */}
                  {siteSettings.heroVideoUrl && (
                    <div className="absolute inset-0 pointer-events-none">
                      <video
                        key={siteSettings.heroVideoUrl}
                        src={siteSettings.heroVideoUrl}
                        autoPlay
                        muted
                        loop
                        playsInline
                        className="w-full h-full object-cover opacity-[0.14]"
                      />
                      <div className="absolute inset-0 bg-gradient-to-b from-[#FAF8F4]/70 via-[#FAF8F4]/85 to-[#FAF8F4]" />
                    </div>
                  )}

                  <div className="relative z-10 max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 py-14 sm:py-20 text-center">
                    <p className="text-[12.5px] font-medium tracking-wide text-[#2F5A45] mb-3">
                      {siteSettings.volumeNumber || "Volume 1"}
                      <span className="mx-2 text-[#B8B0A2]" aria-hidden="true">·</span>
                      {siteSettings.issueEdition || "Wisdom & Grounded Knowledge"}
                    </p>
                    <h1 className="font-serif text-4xl sm:text-5xl lg:text-[3.5rem] font-semibold text-[#1C1917] leading-[1.1] tracking-tight">
                      A calmer place for wisdom and clear thinking.
                    </h1>
                    <p className="mt-4 text-base sm:text-lg text-[#5B564F] leading-relaxed max-w-xl mx-auto font-normal">
                      Thoughtful essays on science, technology, society, and everyday life — written to inform, ground, and inspire.
                    </p>
                  </div>
                </section>
              )}

              <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-10 sm:py-14 space-y-14">
                {/* Featured Lead Story */}
                {leadArticle && (
                  <EditorialHero
                    leadArticle={leadArticle}
                    bookmarks={bookmarks}
                    onBookmarkToggle={handleBookmarkToggle}
                    onSelectArticle={handleSelectArticle}
                  />
                )}

                {/* Unified Filter & Search Strip */}
                <section id="wire-releases-section" className={leadArticle ? "pt-10 border-t border-[#E6E0D6]" : ""}>
                  {currentCategory === "saved" && (
                    <div className="mb-8">
                      <h1 className="font-serif text-3xl sm:text-4xl font-semibold text-[#1C1917]">
                        Saved Essays
                      </h1>
                      <p className="text-sm text-[#635E56] mt-1">
                        Stories you’ve bookmarked to revisit at your own pace.
                      </p>
                    </div>
                  )}

                  <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-10">
                    {/* Category Tabs */}
                    {currentCategory !== "saved" ? (
                      <div className="flex flex-wrap items-center gap-x-5 gap-y-2">
                        {CATEGORY_TABS.map((tab) => {
                          const isActive = currentCategory === tab.value;
                          return (
                            <button
                              key={tab.value}
                              onClick={() => setCategory(tab.value)}
                              className={`text-[14px] pb-1 border-b-[1.5px] transition-colors whitespace-nowrap ${
                                isActive
                                  ? "border-[#2F5A45] text-[#1C1917] font-medium"
                                  : "border-transparent text-[#635E56] hover:text-[#1C1917]"
                              }`}
                            >
                              {tab.label}
                            </button>
                          );
                        })}
                      </div>
                    ) : (
                      <div />
                    )}

                    {/* Clean Single Search Input */}
                    <div className="relative w-full md:w-64 shrink-0">
                      <Search className="w-4 h-4 text-[#8A8378] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                      <input
                        id="frontpage-search-input"
                        type="text"
                        value={searchQuery}
                        onChange={(e) => setSearchQuery(e.target.value)}
                        placeholder="Search essays..."
                        className="w-full pl-9 pr-8 py-2 rounded-md bg-white border border-[#DFD8CC] text-sm text-[#1C1917] placeholder-[#8E877D] focus:outline-none focus:border-[#2F5A45] transition-colors"
                      />
                      {searchQuery && (
                        <button
                          onClick={() => setSearchQuery("")}
                          aria-label="Clear search"
                          className="absolute right-2.5 top-1/2 -translate-y-1/2 text-[#8A8378] hover:text-[#1C1917]"
                        >
                          <X className="w-3.5 h-3.5" />
                        </button>
                      )}
                    </div>
                  </div>

                  {/* Stories Grid */}
                  {gridArticles.length === 0 ? (
                    <div className="text-center py-16 border border-dashed border-[#DFD8CC] rounded-lg bg-white/50">
                      <h3 className="font-serif text-2xl font-semibold text-[#1C1917]">
                        {currentCategory === "saved" ? "No saved essays yet" : "No essays found"}
                      </h3>
                      <p className="text-sm text-[#635E56] mt-2 max-w-md mx-auto">
                        {currentCategory === "saved"
                          ? "Tap the bookmark icon on any story to save it here for calm reading later."
                          : "Try another topic or clear your search to explore all essays."}
                      </p>
                      <button
                        onClick={() => {
                          setCategory("all");
                          setSearchQuery("");
                        }}
                        className="mt-5 px-4 py-2 rounded-full bg-[#2F5A45] hover:bg-[#254937] text-[#FAF8F4] text-sm font-medium transition-colors"
                      >
                        Browse all essays
                      </button>
                    </div>
                  ) : (
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-x-10 gap-y-12">
                      {gridArticles.map((art) => (
                        <ArticleCard
                          key={art.id}
                          article={art}
                          density="grid"
                          isBookmarked={bookmarks.includes(art.id)}
                          onBookmarkToggle={handleBookmarkToggle}
                          onSelect={() => handleSelectArticle(art)}
                        />
                      ))}
                    </div>
                  )}
                </section>
              </div>
            </main>
          )}
        </>
      )}

      {!isAdminMode && <Footer onNavigate={handleFooterNavigate} />}

      <AuthModal
        isOpen={isAuthModalOpen}
        onClose={() => setIsAuthModalOpen(false)}
        onLoginSuccess={handleLoginSuccess}
      />
    </div>
  );
}

export default App;
