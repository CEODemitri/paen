import React, { useState, useEffect, useMemo } from "react";
import { Article, Category, User, UserRole } from "../types";
import {
  loadUsers,
  saveUsers,
  loadArticles,
  loadSiteSettings,
  saveSiteSettings,
  SiteSettings,
  DEFAULT_SITE_SETTINGS,
  setAdminPassword,
} from "../lib/db";
import {
  Users,
  Video as VideoIcon,
  BookOpen,
  KeyRound,
  Shield,
  CheckCircle,
  Clock,
  Trash2,
  RotateCcw,
  Search,
  Save,
  Play,
  UserCheck,
  ArrowLeft,
  FileCheck2,
  Eye,
  EyeOff,
  Check,
  CornerUpLeft,
} from "lucide-react";

const CATEGORY_LABELS: Record<Category, string> = {
  science: "Science",
  tech: "Technology",
  politics: "Society",
  culture: "Culture",
  finance: "Economics",
};

interface AdminPortalProps {
  onExit?: () => void;
  articles?: Article[];
  onUpdateArticle?: (article: Article) => void;
  onDeleteArticle?: (id: string) => void;
  setArticles?: unknown;
  videos?: unknown;
  setVideos?: unknown;
}

type AdminTab = "articles" | "users" | "hero_video" | "vol_edition" | "security";
type ArticleFilter = "pending_review" | "draft" | "published" | "all";

export default function AdminPortal({
  onExit,
  articles: propArticles,
  onUpdateArticle,
  onDeleteArticle,
}: AdminPortalProps) {
  const [activeTab, setActiveTab] = useState<AdminTab>("articles");
  const [users, setUsers] = useState<User[]>(loadUsers);
  const [localArticles, setLocalArticles] = useState<Article[]>(() => propArticles ?? loadArticles());
  const [searchUser, setSearchUser] = useState("");
  const [siteSettings, setSiteSettingsState] = useState<SiteSettings>(loadSiteSettings);

  // Article approvals state
  const [articleFilter, setArticleFilter] = useState<ArticleFilter>("pending_review");
  const [searchArticle, setSearchArticle] = useState("");
  const [expandedArticleId, setExpandedArticleId] = useState<string | null>(null);
  const [noteDrafts, setNoteDrafts] = useState<Record<string, string>>({});
  const [confirmDeleteArticleId, setConfirmDeleteArticleId] = useState<string | null>(null);

  // Form states for settings
  const [volumeNumber, setVolumeNumber] = useState(siteSettings.volumeNumber);
  const [issueEdition, setIssueEdition] = useState(siteSettings.issueEdition);
  const [heroVideoUrl, setHeroVideoUrl] = useState(siteSettings.heroVideoUrl);

  // Passcode form
  const [newPass, setNewPass] = useState("");
  const [passMsg, setPassMsg] = useState("");
  const [successToast, setSuccessToast] = useState("");

  useEffect(() => {
    if (propArticles) {
      setLocalArticles(propArticles);
    }
  }, [propArticles]);

  useEffect(() => {
    const handleSync = () => {
      setUsers(loadUsers());
      if (!propArticles) {
        setLocalArticles(loadArticles());
      }
      const updated = loadSiteSettings();
      setSiteSettingsState(updated);
      setVolumeNumber(updated.volumeNumber);
      setIssueEdition(updated.issueEdition);
      setHeroVideoUrl(updated.heroVideoUrl);
    };

    window.addEventListener("paen_data_sync", handleSync);
    window.addEventListener("storage", handleSync);
    return () => {
      window.removeEventListener("paen_data_sync", handleSync);
      window.removeEventListener("storage", handleSync);
    };
  }, [propArticles]);

  const showToast = (msg: string) => {
    setSuccessToast(msg);
    setTimeout(() => setSuccessToast(""), 3500);
  };

  // Article approval helpers
  const allArticles = propArticles ?? localArticles;

  const articleCounts = useMemo(() => {
    let pending = 0;
    let draft = 0;
    let published = 0;
    for (const art of allArticles) {
      if (art.status === "pending_review") pending += 1;
      else if (art.status === "draft") draft += 1;
      else published += 1;
    }
    return { pending, draft, published, all: allArticles.length };
  }, [allArticles]);

  const filteredArticles = useMemo(() => {
    const query = searchArticle.trim().toLowerCase();
    return allArticles.filter((art) => {
      const normalizedStatus = art.status || "published";
      if (articleFilter !== "all" && normalizedStatus !== articleFilter) return false;
      if (!query) return true;
      return (
        art.title.toLowerCase().includes(query) ||
        art.subtitle.toLowerCase().includes(query) ||
        art.author.toLowerCase().includes(query) ||
        (CATEGORY_LABELS[art.category] || art.category).toLowerCase().includes(query)
      );
    });
  }, [allArticles, articleFilter, searchArticle]);

  const getNoteValue = (art: Article) =>
    noteDrafts[art.id] !== undefined ? noteDrafts[art.id] : art.editorialNotes || "";

  const handleArticleDecision = (
    art: Article,
    nextStatus: "published" | "draft",
    toastMessage: string
  ) => {
    const note = getNoteValue(art).trim();
    const updated: Article = {
      ...art,
      status: nextStatus,
      factChecked: nextStatus === "published",
      editorialNotes: note || undefined,
    };
    if (onUpdateArticle) {
      onUpdateArticle(updated);
    } else {
      setLocalArticles((prev) => prev.map((a) => (a.id === art.id ? updated : a)));
    }
    setNoteDrafts((prev) => {
      const copy = { ...prev };
      delete copy[art.id];
      return copy;
    });
    if (expandedArticleId === art.id) {
      setExpandedArticleId(null);
    }
    showToast(toastMessage);
  };

  const handleDeleteArticleItem = (art: Article) => {
    if (onDeleteArticle) {
      onDeleteArticle(art.id);
    } else {
      setLocalArticles((prev) => prev.filter((a) => a.id !== art.id));
    }
    setConfirmDeleteArticleId(null);
    if (expandedArticleId === art.id) {
      setExpandedArticleId(null);
    }
    showToast(`Deleted "${art.title}".`);
  };

  // User Actions
  const handleRoleChange = (userId: string, newRole: UserRole) => {
    const updated = users.map((u) => {
      if (u.id === userId) {
        return {
          ...u,
          role: newRole,
          status: "approved" as const,
        };
      }
      return u;
    });
    setUsers(updated);
    saveUsers(updated);
    showToast(`User role updated to ${newRole.toUpperCase()}`);
  };

  const handleApproveAuthor = (userId: string) => {
    const updated = users.map((u) => {
      if (u.id === userId) {
        return {
          ...u,
          role: "author" as UserRole,
          status: "approved" as const,
        };
      }
      return u;
    });
    setUsers(updated);
    saveUsers(updated);
    showToast("Author application approved!");
  };

  const handleRejectAuthor = (userId: string) => {
    const updated = users.map((u) => {
      if (u.id === userId) {
        return {
          ...u,
          role: "user" as UserRole,
          status: "approved" as const,
          requestedRole: undefined,
        };
      }
      return u;
    });
    setUsers(updated);
    saveUsers(updated);
    showToast("Author request declined. User retained as reader.");
  };

  const handleDeleteUser = (userId: string, userName: string) => {
    if (confirm(`Remove user "${userName}" from the registry?`)) {
      const updated = users.filter((u) => u.id !== userId);
      setUsers(updated);
      saveUsers(updated);
      showToast(`User ${userName} removed.`);
    }
  };

  // Site Settings Actions
  const handleSaveVideoSettings = (e: React.FormEvent) => {
    e.preventDefault();
    const updated: SiteSettings = {
      ...siteSettings,
      heroVideoUrl: heroVideoUrl.trim() || DEFAULT_SITE_SETTINGS.heroVideoUrl,
    };
    setSiteSettingsState(updated);
    saveSiteSettings(updated);
    showToast("Hero background video updated!");
  };

  const handleResetVideo = () => {
    const updated: SiteSettings = {
      ...siteSettings,
      heroVideoUrl: DEFAULT_SITE_SETTINGS.heroVideoUrl,
    };
    setHeroVideoUrl(DEFAULT_SITE_SETTINGS.heroVideoUrl);
    setSiteSettingsState(updated);
    saveSiteSettings(updated);
    showToast("Reset to default lifetime background video.");
  };

  const handleSaveVolEdition = (e: React.FormEvent) => {
    e.preventDefault();
    const updated: SiteSettings = {
      ...siteSettings,
      volumeNumber: volumeNumber.trim() || DEFAULT_SITE_SETTINGS.volumeNumber,
      issueEdition: issueEdition.trim() || DEFAULT_SITE_SETTINGS.issueEdition,
    };
    setSiteSettingsState(updated);
    saveSiteSettings(updated);
    showToast("Publication Volume and Edition updated!");
  };

  const handleUpdatePassword = (e: React.FormEvent) => {
    e.preventDefault();
    if (newPass.length < 4) {
      setPassMsg("Password must be at least 4 characters.");
      return;
    }
    setAdminPassword(newPass);
    setNewPass("");
    setPassMsg("Admin password successfully updated.");
    setTimeout(() => setPassMsg(""), 3500);
  };

  // Filter users
  const filteredUsers = users.filter(
    (u) =>
      u.name.toLowerCase().includes(searchUser.toLowerCase()) ||
      u.email.toLowerCase().includes(searchUser.toLowerCase()) ||
      u.role.toLowerCase().includes(searchUser.toLowerCase()) ||
      (u.institution && u.institution.toLowerCase().includes(searchUser.toLowerCase()))
  );

  const pendingAuthors = users.filter(
    (u) => u.requestedRole === "author" && u.status === "pending_approval"
  );

  return (
    <div className="w-full bg-[#FAF8F4] dark:bg-[#0C1422] min-h-screen text-[#1C1917] dark:text-[#EDF2F8] font-sans pb-24 transition-colors duration-700">
      {/* Top Banner */}
      <div className="bg-white/95 dark:bg-[#0E1828]/95 backdrop-blur-md text-[#1C1917] dark:text-[#EDF2F8] px-6 py-4 border-b border-[#E6E0D6] dark:border-[#203049] flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 rounded-md bg-[#2F5A45]/10 dark:bg-[#8CB5F0]/15 flex items-center justify-center">
            <Shield className="w-4 h-4 text-[#2F5A45] dark:text-[#8CB5F0]" />
          </div>
          <div>
            <h1 className="font-serif text-xl font-semibold text-[#1C1917] dark:text-[#EDF2F8] leading-tight">
              Huemour Admin Desk
            </h1>
            <p className="text-xs text-[#635E56] dark:text-[#9CB0CA]">
              Article approvals, users, welcome video, volume number, and passcode
            </p>
          </div>
        </div>

        <div className="flex items-center gap-3">
          {onExit && (
            <button
              onClick={onExit}
              className="flex items-center gap-2 px-4 py-2 rounded-full bg-[#FAF8F4] dark:bg-[#142238] hover:bg-[#F3EFE7] dark:hover:bg-[#1C2F4B] text-[#1C1917] dark:text-[#EDF2F8] border border-[#DFD8CC] dark:border-[#263A59] text-xs font-medium transition-colors"
            >
              <ArrowLeft className="w-3.5 h-3.5 text-[#2F5A45] dark:text-[#8CB5F0]" />
              <span>Return to Journal</span>
            </button>
          )}
        </div>
      </div>

      {/* Success Notification */}
      {successToast && (
        <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 mt-4">
          <div className="p-3 rounded-md bg-[#2F5A45] dark:bg-[#193052] border border-[#2F5A45] dark:border-[#8CB5F0]/40 text-white dark:text-[#E6F0FF] text-xs font-medium flex items-center gap-2 shadow-sm">
            <CheckCircle className="w-4 h-4 text-[#CFEAD9] dark:text-[#8CB5F0] shrink-0" />
            <span>{successToast}</span>
          </div>
        </div>
      )}

      {/* Main Container */}
      <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 pt-6">
        {/* Navigation Tabs */}
        <div className="flex flex-wrap items-center gap-2 border-b border-[#E6E0D6] dark:border-[#203049] pb-4 mb-6">
          <button
            onClick={() => setActiveTab("articles")}
            className={`px-4 py-2 rounded-full text-xs font-medium flex items-center gap-2 transition-colors ${
              activeTab === "articles"
                ? "bg-[#2F5A45] text-[#FAF8F4] dark:bg-[#8CB5F0] dark:text-[#0C1422]"
                : "bg-white dark:bg-[#121C2E] text-[#524E47] dark:text-[#B4C4D8] hover:bg-[#F3EFE7] dark:hover:bg-[#1A2940] border border-[#DFD8CC] dark:border-[#22324A]"
            }`}
          >
            <FileCheck2 className="w-3.5 h-3.5" />
            <span>Article Approvals</span>
            {articleCounts.pending > 0 && (
              <span
                className={`min-w-[18px] h-[18px] px-1 text-[10px] font-semibold rounded-full flex items-center justify-center tabular-nums ${
                  activeTab === "articles"
                    ? "bg-[#FAF8F4] text-[#2F5A45] dark:bg-[#0C1422] dark:text-[#8CB5F0]"
                    : "bg-[#C67A4B] text-white dark:bg-[#8CB5F0] dark:text-[#0C1422]"
                }`}
              >
                {articleCounts.pending}
              </span>
            )}
          </button>

          <button
            onClick={() => setActiveTab("users")}
            className={`px-4 py-2 rounded-full text-xs font-medium flex items-center gap-2 transition-colors ${
              activeTab === "users"
                ? "bg-[#2F5A45] text-[#FAF8F4] dark:bg-[#8CB5F0] dark:text-[#0C1422]"
                : "bg-white dark:bg-[#121C2E] text-[#524E47] dark:text-[#B4C4D8] hover:bg-[#F3EFE7] dark:hover:bg-[#1A2940] border border-[#DFD8CC] dark:border-[#22324A]"
            }`}
          >
            <Users className="w-3.5 h-3.5" />
            <span className="tabular-nums">Users ({users.length})</span>
            {pendingAuthors.length > 0 && (
              <span className="min-w-[18px] h-[18px] px-1 bg-[#C67A4B] text-white text-[10px] font-semibold rounded-full flex items-center justify-center tabular-nums">
                {pendingAuthors.length}
              </span>
            )}
          </button>

          <button
            onClick={() => setActiveTab("hero_video")}
            className={`px-4 py-2 rounded-full text-xs font-medium flex items-center gap-2 transition-colors ${
              activeTab === "hero_video"
                ? "bg-[#2F5A45] text-[#FAF8F4] dark:bg-[#8CB5F0] dark:text-[#0C1422]"
                : "bg-white dark:bg-[#121C2E] text-[#524E47] dark:text-[#B4C4D8] hover:bg-[#F3EFE7] dark:hover:bg-[#1A2940] border border-[#DFD8CC] dark:border-[#22324A]"
            }`}
          >
            <VideoIcon className="w-3.5 h-3.5" />
            <span>Hero Video</span>
          </button>

          <button
            onClick={() => setActiveTab("vol_edition")}
            className={`px-4 py-2 rounded-full text-xs font-medium flex items-center gap-2 transition-colors ${
              activeTab === "vol_edition"
                ? "bg-[#2F5A45] text-[#FAF8F4] dark:bg-[#8CB5F0] dark:text-[#0C1422]"
                : "bg-white dark:bg-[#121C2E] text-[#524E47] dark:text-[#B4C4D8] hover:bg-[#F3EFE7] dark:hover:bg-[#1A2940] border border-[#DFD8CC] dark:border-[#22324A]"
            }`}
          >
            <BookOpen className="w-3.5 h-3.5" />
            <span>Volume & Edition</span>
          </button>

          <button
            onClick={() => setActiveTab("security")}
            className={`px-4 py-2 rounded-full text-xs font-medium flex items-center gap-2 transition-colors ${
              activeTab === "security"
                ? "bg-[#2F5A45] text-[#FAF8F4] dark:bg-[#8CB5F0] dark:text-[#0C1422]"
                : "bg-white dark:bg-[#121C2E] text-[#524E47] dark:text-[#B4C4D8] hover:bg-[#F3EFE7] dark:hover:bg-[#1A2940] border border-[#DFD8CC] dark:border-[#22324A]"
            }`}
          >
            <KeyRound className="w-3.5 h-3.5" />
            <span>Passcode</span>
          </button>
        </div>

        {/* ==================================================== */}
        {/* TAB 0: ARTICLE APPROVALS                             */}
        {/* ==================================================== */}
        {activeTab === "articles" && (
          <div className="space-y-6">
            {/* Filter & Search Bar */}
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
              <div className="flex items-center gap-5 overflow-x-auto no-scrollbar pb-1">
                {(
                  [
                    { id: "pending_review", label: "Pending Review", count: articleCounts.pending },
                    { id: "draft", label: "Drafts", count: articleCounts.draft },
                    { id: "published", label: "Published", count: articleCounts.published },
                    { id: "all", label: "All", count: articleCounts.all },
                  ] as const
                ).map((tab) => {
                  const active = articleFilter === tab.id;
                  return (
                    <button
                      key={tab.id}
                      type="button"
                      onClick={() => setArticleFilter(tab.id)}
                      className={`pb-1.5 border-b-[1.5px] text-sm whitespace-nowrap shrink-0 transition-colors tabular-nums ${
                        active
                          ? "border-[#2F5A45] text-[#1C1917] dark:border-[#8CB5F0] dark:text-[#EDF2F8] font-medium"
                          : "border-transparent text-[#635E56] hover:text-[#1C1917] dark:text-[#9CB0CA] dark:hover:text-[#EDF2F8]"
                      }`}
                    >
                      {tab.label}{" "}
                      <span className="text-xs opacity-70">({tab.count})</span>
                    </button>
                  );
                })}
              </div>

              <div className="relative w-full md:w-64 shrink-0">
                <Search className="w-3.5 h-3.5 text-[#8A8378] dark:text-[#7E94B2] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                <input
                  type="text"
                  placeholder="Search title, author, topic..."
                  value={searchArticle}
                  onChange={(e) => setSearchArticle(e.target.value)}
                  className="w-full pl-9 pr-3 py-2 rounded-full bg-white dark:bg-[#121C2E] border border-[#DFD8CC] dark:border-[#24344E] text-xs text-[#1C1917] dark:text-[#EDF2F8] placeholder-[#8E877D] dark:placeholder-[#7A8EA9] focus:outline-none focus:border-[#2F5A45] dark:focus:border-[#8CB5F0] transition-colors"
                />
              </div>
            </div>

            {/* Articles List */}
            {filteredArticles.length === 0 ? (
              <div className="py-16 px-6 text-center rounded-lg border border-dashed border-[#DFD8CC] dark:border-[#24344E] bg-white/60 dark:bg-[#121C2E]/60">
                <FileCheck2 className="w-7 h-7 mx-auto text-[#8A8378] dark:text-[#7E94B2] mb-3" />
                <h3 className="font-serif text-2xl font-semibold text-[#1C1917] dark:text-[#EDF2F8]">
                  {articleFilter === "pending_review"
                    ? "All caught up — no essays awaiting review"
                    : "No essays match this view"}
                </h3>
                <p className="text-sm text-[#635E56] dark:text-[#A4B4CB] mt-2 max-w-md mx-auto leading-relaxed">
                  {articleFilter === "pending_review"
                    ? "When authors click Submit for review in Writer Desk, their essays will land right here for you to preview, leave notes, and publish."
                    : "Switch status tabs or clear your search to view other essays."}
                </p>
                {articleFilter === "pending_review" && (
                  <button
                    type="button"
                    onClick={() => setArticleFilter("all")}
                    className="mt-5 px-4 py-2 rounded-full border border-[#DFD8CC] dark:border-[#2A3F5F] bg-white dark:bg-[#142238] hover:border-[#2F5A45] dark:hover:border-[#8CB5F0] text-xs font-medium text-[#1C1917] dark:text-[#EDF2F8] transition-colors"
                  >
                    Browse all essays ({articleCounts.all})
                  </button>
                )}
              </div>
            ) : (
              <div className="space-y-4">
                {filteredArticles.map((art) => {
                  const status = art.status || "published";
                  const isPending = status === "pending_review";
                  const isPublished = status === "published";
                  const isExpanded = expandedArticleId === art.id;
                  const confirmingDelete = confirmDeleteArticleId === art.id;

                  return (
                    <article
                      key={art.id}
                      className={`rounded-lg border overflow-hidden transition-colors ${
                        isPending
                          ? "bg-[#FFFDF9] dark:bg-[#132035] border-[#C67A4B]/45 dark:border-[#8CB5F0]/40"
                          : "bg-white dark:bg-[#121C2E] border-[#E6E0D6] dark:border-[#22324A]"
                      }`}
                    >
                      <div className="p-5 sm:p-6 flex flex-col sm:flex-row gap-5">
                        {/* Thumbnail */}
                        {art.imageUrl && (
                          <div className="w-full sm:w-32 h-36 sm:h-24 rounded-md overflow-hidden bg-[#EAE4D9] dark:bg-[#192840] shrink-0">
                            <img
                              src={art.imageUrl}
                              alt=""
                              className="w-full h-full object-cover"
                            />
                          </div>
                        )}

                        {/* Details & Actions */}
                        <div className="flex-1 min-w-0 space-y-2.5">
                          <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-[12px] text-[#635E56] dark:text-[#9CB0CA] tabular-nums">
                            <span
                              className={`font-medium ${
                                isPending
                                  ? "text-[#B85E31] dark:text-[#F2B284]"
                                  : isPublished
                                  ? "text-[#2F5A45] dark:text-[#8CB5F0]"
                                  : "text-[#7D6639] dark:text-[#C5B38A]"
                              }`}
                            >
                              {isPending
                                ? "Pending review"
                                : isPublished
                                ? "Published"
                                : "Draft"}
                            </span>
                            <span aria-hidden="true" className="opacity-50">·</span>
                            <span>{CATEGORY_LABELS[art.category] || art.category}</span>
                            <span aria-hidden="true" className="opacity-50">·</span>
                            <span>{art.author}</span>
                            <span aria-hidden="true" className="opacity-50">·</span>
                            <span>{art.readTime}</span>
                            <span aria-hidden="true" className="opacity-50">·</span>
                            <span>{art.date}</span>
                          </div>

                          <div>
                            <h3 className="font-serif text-2xl font-semibold text-[#1C1917] dark:text-[#EDF2F8] leading-snug">
                              {art.title}
                            </h3>
                            <p className="text-sm text-[#5B564F] dark:text-[#A4B4CB] mt-1 line-clamp-2 leading-relaxed">
                              {art.subtitle}
                            </p>
                          </div>

                          {/* Existing editorial note display when collapsed */}
                          {!isExpanded && art.editorialNotes && (
                            <p className="text-xs text-[#635E56] dark:text-[#9CB0CA] italic border-l-2 border-[#C67A4B]/50 dark:border-[#8CB5F0]/50 pl-3 py-0.5">
                              Note: {art.editorialNotes}
                            </p>
                          )}

                          {/* Action Controls */}
                          <div className="pt-2 flex flex-wrap items-center gap-2">
                            <button
                              type="button"
                              onClick={() =>
                                setExpandedArticleId(isExpanded ? null : art.id)
                              }
                              className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full border border-[#DFD8CC] dark:border-[#2A3E5D] bg-[#FAF8F4] dark:bg-[#0E1828] hover:border-[#2F5A45] dark:hover:border-[#8CB5F0] text-xs font-medium text-[#1C1917] dark:text-[#EDF2F8] transition-colors"
                            >
                              {isExpanded ? (
                                <>
                                  <EyeOff className="w-3.5 h-3.5" /> Hide Preview
                                </>
                              ) : (
                                <>
                                  <Eye className="w-3.5 h-3.5" /> Preview & Note
                                </>
                              )}
                            </button>

                            {!isPublished && (
                              <button
                                type="button"
                                onClick={() =>
                                  handleArticleDecision(
                                    art,
                                    "published",
                                    `Approved and published "${art.title}".`
                                  )
                                }
                                className="inline-flex items-center gap-1.5 px-4 py-1.5 rounded-full bg-[#2F5A45] hover:bg-[#244836] text-[#FAF8F4] dark:bg-[#8CB5F0] dark:hover:bg-[#A6C7F5] dark:text-[#0C1422] text-xs font-medium transition-colors"
                              >
                                <Check className="w-3.5 h-3.5" />
                                Approve & Publish
                              </button>
                            )}

                            {(isPending || isPublished) && (
                              <button
                                type="button"
                                onClick={() =>
                                  handleArticleDecision(
                                    art,
                                    "draft",
                                    isPending
                                      ? `Returned "${art.title}" to drafts with your note.`
                                      : `Unpublished "${art.title}" to drafts.`
                                  )
                                }
                                className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full border border-[#DFD8CC] dark:border-[#2A3E5D] hover:border-[#B85E31] dark:hover:border-[#F2B284] text-xs font-medium text-[#524E47] dark:text-[#B4C4D8] hover:text-[#1C1917] dark:hover:text-[#EDF2F8] transition-colors"
                              >
                                <CornerUpLeft className="w-3.5 h-3.5" />
                                {isPending ? "Send Back to Draft" : "Unpublish"}
                              </button>
                            )}

                            {confirmingDelete ? (
                              <div className="inline-flex items-center gap-1.5 ml-auto">
                                <button
                                  type="button"
                                  onClick={() => handleDeleteArticleItem(art)}
                                  className="px-3 py-1.5 rounded-full bg-[#8B3A2E] hover:bg-[#732E24] text-white text-xs font-medium"
                                >
                                  Confirm Delete
                                </button>
                                <button
                                  type="button"
                                  onClick={() => setConfirmDeleteArticleId(null)}
                                  className="px-2 py-1.5 text-xs text-[#635E56] dark:text-[#9CB0CA]"
                                >
                                  Cancel
                                </button>
                              </div>
                            ) : (
                              <button
                                type="button"
                                onClick={() => setConfirmDeleteArticleId(art.id)}
                                title="Delete essay"
                                aria-label={`Delete ${art.title}`}
                                className="ml-auto p-1.5 rounded-full text-[#8A8378] dark:text-[#7E94B2] hover:text-[#8B3A2E] dark:hover:text-[#F29C8E] transition-colors"
                              >
                                <Trash2 className="w-4 h-4" />
                              </button>
                            )}
                          </div>
                        </div>
                      </div>

                      {/* Expandable Full Preview & Editorial Feedback Note */}
                      {isExpanded && (
                        <div className="border-t border-[#E6E0D6] dark:border-[#22324A] bg-[#FAF8F4] dark:bg-[#0D1626] p-5 sm:p-6 space-y-5">
                          <div className="space-y-3 max-w-2xl">
                            <p className="text-[11.5px] font-medium text-[#635E56] dark:text-[#9CB0CA]">
                              Essay Preview
                            </p>
                            <div className="font-serif text-[17.5px] leading-[1.72] text-[#2A2622] dark:text-[#DCE5F2] whitespace-pre-wrap">
                              {art.content}
                            </div>
                          </div>

                          {art.sources && art.sources.length > 0 && (
                            <div className="pt-3 border-t border-[#E6E0D6] dark:border-[#203049] space-y-1.5">
                              <p className="text-[11.5px] font-medium text-[#635E56] dark:text-[#9CB0CA]">
                                Sources
                              </p>
                              <ul className="text-xs text-[#524E47] dark:text-[#A4B4CB] space-y-1 list-disc list-inside">
                                {art.sources.map((src, i) => (
                                  <li key={i}>{src}</li>
                                ))}
                              </ul>
                            </div>
                          )}

                          <div className="pt-3 border-t border-[#E6E0D6] dark:border-[#203049] space-y-2 max-w-2xl">
                            <label
                              htmlFor={`editorial-note-${art.id}`}
                              className="block text-[12px] font-medium text-[#4A463F] dark:text-[#C5D2E4]"
                            >
                              Editorial note for the author <span className="font-normal text-[#8E877D] dark:text-[#7E94B2]">(optional)</span>
                            </label>
                            <textarea
                              id={`editorial-note-${art.id}`}
                              rows={2}
                              value={getNoteValue(art)}
                              onChange={(e) =>
                                setNoteDrafts((prev) => ({
                                  ...prev,
                                  [art.id]: e.target.value,
                                }))
                              }
                              placeholder="Share feedback before approving or returning to draft..."
                              className="w-full px-3.5 py-2.5 rounded-md bg-white dark:bg-[#121C2E] border border-[#DFD8CC] dark:border-[#24344E] text-sm text-[#1C1917] dark:text-[#EDF2F8] placeholder-[#8E877D] dark:placeholder-[#7A8EA9] focus:outline-none focus:border-[#2F5A45] dark:focus:border-[#8CB5F0] resize-y"
                            />
                            <div className="flex flex-wrap items-center gap-2 pt-1">
                              {!isPublished && (
                                <button
                                  type="button"
                                  onClick={() =>
                                    handleArticleDecision(
                                      art,
                                      "published",
                                      `Approved and published "${art.title}".`
                                    )
                                  }
                                  className="px-4 py-2 rounded-full bg-[#2F5A45] hover:bg-[#244836] text-[#FAF8F4] dark:bg-[#8CB5F0] dark:hover:bg-[#A6C7F5] dark:text-[#0C1422] text-xs font-medium transition-colors"
                                >
                                  Approve & Publish with Note
                                </button>
                              )}
                              <button
                                type="button"
                                onClick={() =>
                                  handleArticleDecision(
                                    art,
                                    "draft",
                                    `Saved note and moved "${art.title}" to drafts.`
                                  )
                                }
                                className="px-4 py-2 rounded-full border border-[#DFD8CC] dark:border-[#2A3E5D] bg-white dark:bg-[#121C2E] hover:border-[#B85E31] dark:hover:border-[#F2B284] text-xs font-medium text-[#1C1917] dark:text-[#EDF2F8] transition-colors"
                              >
                                Send Back to Draft with Note
                              </button>
                            </div>
                          </div>
                        </div>
                      )}
                    </article>
                  );
                })}
              </div>
            )}
          </div>
        )}

        {/* ==================================================== */}
        {/* TAB 1: USER MANAGEMENT                               */}
        {/* ==================================================== */}
        {activeTab === "users" && (
          <div className="space-y-6">
            {/* Pending Author Approval Banner */}
            {pendingAuthors.length > 0 && (
              <div className="p-4 bg-amber-500/10 border border-amber-500/40 rounded-md">
                <div className="flex items-center gap-2 text-amber-800 dark:text-amber-300 font-mono text-xs uppercase font-bold tracking-wider mb-2">
                  <Clock className="w-4 h-4 text-amber-600" />
                  <span>Pending Author Approvals ({pendingAuthors.length})</span>
                </div>
                <div className="space-y-2">
                  {pendingAuthors.map((u) => (
                    <div
                      key={u.id}
                      className="p-3 bg-white dark:bg-[#121C2E] border border-amber-500/30 rounded-md flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3"
                    >
                      <div>
                        <div className="font-serif font-bold text-sm text-[#1C1917] dark:text-[#EDF2F8]">{u.name}</div>
                        <div className="text-xs font-mono text-[#635E56] dark:text-[#9CB0CA]">{u.email}</div>
                        {u.institution && (
                          <div className="text-[11px] text-[#2F5A45] dark:text-[#8CB5F0] mt-0.5">
                            {u.institution}
                          </div>
                        )}
                        {u.bio && (
                          <p className="text-xs text-[#5B564F] dark:text-[#A4B4CB] mt-1 italic font-light">
                            "{u.bio}"
                          </p>
                        )}
                      </div>
                      <div className="flex items-center gap-2">
                        <button
                          onClick={() => handleApproveAuthor(u.id)}
                          className="px-3 py-1.5 rounded-full bg-[#2F5A45] hover:bg-[#244836] text-white text-xs font-medium flex items-center gap-1.5"
                        >
                          <UserCheck className="w-3.5 h-3.5" /> Approve Author
                        </button>
                        <button
                          onClick={() => handleRejectAuthor(u.id)}
                          className="px-3 py-1.5 rounded-full border border-[#DFD8CC] dark:border-[#2A3E5D] hover:bg-[#F3EFE7] dark:hover:bg-[#1A2940] text-[#524E47] dark:text-[#B4C4D8] text-xs font-medium"
                        >
                          Keep as Reader
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* User Search & Stats Filter */}
            <div className="p-4 rounded-lg bg-white dark:bg-[#121C2E] border border-[#E6E0D6] dark:border-[#22324A] flex flex-col sm:flex-row justify-between items-center gap-4">
              <div className="relative w-full sm:w-80">
                <Search className="w-3.5 h-3.5 text-[#8A8378] dark:text-[#7E94B2] absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  placeholder="Filter users by name, email, or role..."
                  value={searchUser}
                  onChange={(e) => setSearchUser(e.target.value)}
                  className="w-full pl-9 pr-3 py-1.5 rounded-full bg-[#FAF8F4] dark:bg-[#0C1422] border border-[#DFD8CC] dark:border-[#24344E] text-xs text-[#1C1917] dark:text-[#EDF2F8] focus:outline-none focus:border-[#2F5A45] dark:focus:border-[#8CB5F0]"
                />
              </div>

              <div className="flex items-center gap-3 text-xs text-[#635E56] dark:text-[#9CB0CA] tabular-nums">
                <span>
                  Admins: <strong className="text-[#1C1917] dark:text-[#EDF2F8]">{users.filter((u) => u.role === "admin").length}</strong>
                </span>
                <span>·</span>
                <span>
                  Authors: <strong className="text-[#1C1917] dark:text-[#EDF2F8]">{users.filter((u) => u.role === "author").length}</strong>
                </span>
                <span>·</span>
                <span>
                  Readers: <strong className="text-[#1C1917] dark:text-[#EDF2F8]">{users.filter((u) => u.role === "user").length}</strong>
                </span>
              </div>
            </div>

            {/* Users Roster Table */}
            <div className="bg-white dark:bg-[#121C2E] border border-[#E6E0D6] dark:border-[#22324A] rounded-lg overflow-x-auto shadow-sm">
              <table className="w-full text-left text-xs border-collapse">
                <thead>
                  <tr className="bg-[#F3EFE7] dark:bg-[#162338] border-b border-[#E6E0D6] dark:border-[#22324A] text-[10px] font-mono uppercase tracking-wider text-[#635E56] dark:text-[#9CB0CA]">
                    <th className="py-2.5 px-4 font-bold">User Identity</th>
                    <th className="py-2.5 px-4 font-bold">Correspondence</th>
                    <th className="py-2.5 px-4 font-bold">Role</th>
                    <th className="py-2.5 px-4 font-bold">Status</th>
                    <th className="py-2.5 px-4 font-bold text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#EEE8DE] dark:divide-[#203049] font-sans">
                  {filteredUsers.map((u) => (
                    <tr key={u.id} className="hover:bg-[#FAF8F4] dark:hover:bg-[#16243B] transition-colors">
                      <td className="py-3 px-4">
                        <div className="font-serif font-bold text-sm text-[#1C1917] dark:text-[#EDF2F8]">{u.name}</div>
                        {u.institution && (
                          <div className="text-[10px] font-mono text-[#635E56] dark:text-[#9CB0CA] mt-0.5">{u.institution}</div>
                        )}
                      </td>
                      <td className="py-3 px-4 font-mono text-[#5B564F] dark:text-[#A4B4CB]">
                        {u.email}
                      </td>
                      <td className="py-3 px-4">
                        <select
                          value={u.role}
                          onChange={(e) => handleRoleChange(u.id, e.target.value as UserRole)}
                          className={`px-2 py-1 rounded text-[10px] font-mono uppercase font-bold border focus:outline-none ${
                            u.role === "admin"
                              ? "bg-amber-100 dark:bg-amber-950/60 border-amber-400 text-amber-800 dark:text-amber-300"
                              : u.role === "author"
                              ? "bg-emerald-100 dark:bg-emerald-950/60 border-emerald-400 text-emerald-800 dark:text-emerald-300"
                              : "bg-zinc-100 dark:bg-[#1B2B44] border-zinc-300 dark:border-[#2C4263] text-zinc-700 dark:text-[#C5D4E8]"
                          }`}
                        >
                          <option value="user">Reader</option>
                          <option value="author">Author</option>
                          <option value="admin">Admin</option>
                        </select>
                      </td>
                      <td className="py-3 px-4">
                        <span
                          className={`inline-block px-2 py-0.5 rounded text-[9px] font-mono uppercase tracking-wider font-bold ${
                            u.status === "approved"
                              ? "bg-emerald-100 dark:bg-emerald-900/40 text-emerald-800 dark:text-emerald-300"
                              : "bg-amber-100 dark:bg-amber-900/40 text-amber-800 dark:text-amber-300"
                          }`}
                        >
                          {u.status}
                        </span>
                      </td>
                      <td className="py-3 px-4 text-right">
                        <button
                          onClick={() => handleDeleteUser(u.id, u.name)}
                          className="p-1 text-[#8A8378] hover:text-rose-600 transition-colors"
                          title="Delete user"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </td>
                    </tr>
                  ))}
                  {filteredUsers.length === 0 && (
                    <tr>
                      <td colSpan={5} className="py-8 text-center text-xs font-mono text-[#635E56] dark:text-[#9CB0CA]">
                        No registered users match your query.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* ==================================================== */}
        {/* TAB 2: HERO BACKGROUND VIDEO                         */}
        {/* ==================================================== */}
        {activeTab === "hero_video" && (
          <div className="space-y-6">
            <div className="p-6 rounded-lg bg-white dark:bg-[#121C2E] border border-[#E6E0D6] dark:border-[#22324A] space-y-4">
              <div className="border-b border-[#E6E0D6] dark:border-[#203049] pb-3">
                <span className="text-[10px] font-mono uppercase tracking-widest text-[#2F5A45] dark:text-[#8CB5F0] font-bold">
                  MASTHEAD MEDIA CONFIGURATION
                </span>
                <h3 className="font-serif text-xl font-bold text-[#1C1917] dark:text-[#EDF2F8]">Hero Background Video</h3>
                <p className="text-xs text-[#635E56] dark:text-[#9CB0CA] mt-1">
                  The subtle looping video displayed softly behind the Huemour welcome banner.
                </p>
              </div>

              <div className="space-y-2">
                <div className="text-[10px] font-mono uppercase tracking-wider text-[#635E56] dark:text-[#9CB0CA] font-bold">
                  Active Video Feed Preview:
                </div>
                <div className="relative w-full h-56 sm:h-72 bg-black rounded-md overflow-hidden border border-[#DFD8CC] dark:border-[#263854] shadow-inner flex items-center justify-center">
                  <video
                    key={heroVideoUrl}
                    src={heroVideoUrl}
                    className="w-full h-full object-cover"
                    autoPlay
                    loop
                    muted
                    playsInline
                  />
                  <div className="absolute bottom-2 left-2 px-2 py-0.5 bg-black/70 text-emerald-400 font-mono text-[9px] uppercase tracking-wider flex items-center gap-1.5 rounded">
                    <Play className="w-2.5 h-2.5 fill-current" />
                    <span>CURRENT FEED ACTIVE</span>
                  </div>
                </div>
              </div>

              <form onSubmit={handleSaveVideoSettings} className="space-y-4 pt-2">
                <div>
                  <label className="block text-[10px] font-mono uppercase tracking-widest text-[#635E56] dark:text-[#9CB0CA] font-bold mb-1">
                    Video Source URL / Local Asset Path
                  </label>
                  <input
                    type="text"
                    value={heroVideoUrl}
                    onChange={(e) => setHeroVideoUrl(e.target.value)}
                    placeholder="/assets/eagle-flying.mp4"
                    className="w-full px-3 py-2 rounded-md bg-[#FAF8F4] dark:bg-[#0C1422] border border-[#DFD8CC] dark:border-[#24344E] font-mono text-xs text-[#1C1917] dark:text-[#EDF2F8] focus:outline-none focus:border-[#2F5A45] dark:focus:border-[#8CB5F0]"
                    required
                  />
                  <div className="mt-1 flex items-center justify-between text-[10px] font-mono text-[#635E56] dark:text-[#9CB0CA]">
                    <span>Default Lifetime Video: <code>/assets/eagle-flying.mp4</code></span>
                    <button
                      type="button"
                      onClick={handleResetVideo}
                      className="text-amber-700 dark:text-amber-400 hover:underline flex items-center gap-1 font-bold"
                    >
                      <RotateCcw className="w-3 h-3" /> Reset to Default
                    </button>
                  </div>
                </div>

                <div className="flex items-center justify-end gap-3 pt-2 border-t border-[#E6E0D6] dark:border-[#203049]">
                  <button
                    type="submit"
                    className="px-5 py-2 rounded-full bg-[#2F5A45] hover:bg-[#244836] text-[#FAF8F4] dark:bg-[#8CB5F0] dark:hover:bg-[#A6C7F5] dark:text-[#0C1422] text-xs font-medium flex items-center gap-1.5 shadow-sm"
                  >
                    <Save className="w-3.5 h-3.5" />
                    <span>Save Video Settings</span>
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}

        {/* ==================================================== */}
        {/* TAB 3: VOLUME NUMBER & EDITION                       */}
        {/* ==================================================== */}
        {activeTab === "vol_edition" && (
          <div className="space-y-6">
            <div className="p-6 rounded-lg bg-white dark:bg-[#121C2E] border border-[#E6E0D6] dark:border-[#22324A] space-y-4">
              <div className="border-b border-[#E6E0D6] dark:border-[#203049] pb-3">
                <span className="text-[10px] font-mono uppercase tracking-widest text-[#B85E31] dark:text-[#F2B284] font-bold">
                  PUBLICATION METADATA
                </span>
                <h3 className="font-serif text-xl font-bold text-[#1C1917] dark:text-[#EDF2F8]">Volume & Edition Header</h3>
                <p className="text-xs text-[#635E56] dark:text-[#9CB0CA] mt-1">
                  Adjust the masthead volume number and edition subtitle printed across the front page.
                </p>
              </div>

              <div className="p-4 rounded-md bg-[#FAF8F4] dark:bg-[#0C1422] border border-[#E6E0D6] dark:border-[#203049] space-y-2">
                <div className="text-[9px] font-mono uppercase tracking-wider text-[#8A8378] dark:text-[#7E94B2] font-bold">
                  Live Masthead Display Preview:
                </div>
                <div className="flex items-center justify-between border-b border-[#E6E0D6] dark:border-[#203049] pb-2 text-xs">
                  <span className="font-medium text-[#1C1917] dark:text-[#EDF2F8]">
                    Huemour · <span className="text-[#2F5A45] dark:text-[#8CB5F0]">{issueEdition || "Wisdom & Grounded Knowledge"}</span>
                  </span>
                  <span className="px-2 py-0.5 rounded bg-[#F3EFE7] dark:bg-[#162338] text-[#1C1917] dark:text-[#EDF2F8] font-medium">
                    {volumeNumber || "Volume 1"}
                  </span>
                </div>
              </div>

              <form onSubmit={handleSaveVolEdition} className="space-y-4 pt-2">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-[10px] font-mono uppercase tracking-widest text-[#635E56] dark:text-[#9CB0CA] font-bold mb-1">
                      Volume Identifier
                    </label>
                    <input
                      type="text"
                      value={volumeNumber}
                      onChange={(e) => setVolumeNumber(e.target.value)}
                      placeholder="e.g. VOL. 1 or VOL. XXIV"
                      className="w-full px-3 py-2 rounded-md bg-[#FAF8F4] dark:bg-[#0C1422] border border-[#DFD8CC] dark:border-[#24344E] font-mono text-xs text-[#1C1917] dark:text-[#EDF2F8] focus:outline-none focus:border-[#2F5A45] dark:focus:border-[#8CB5F0]"
                      required
                    />
                  </div>

                  <div>
                    <label className="block text-[10px] font-mono uppercase tracking-widest text-[#635E56] dark:text-[#9CB0CA] font-bold mb-1">
                      Edition Tagline
                    </label>
                    <input
                      type="text"
                      value={issueEdition}
                      onChange={(e) => setIssueEdition(e.target.value)}
                      placeholder="e.g. SPECIAL FIELD EDITION"
                      className="w-full px-3 py-2 rounded-md bg-[#FAF8F4] dark:bg-[#0C1422] border border-[#DFD8CC] dark:border-[#24344E] font-mono text-xs text-[#1C1917] dark:text-[#EDF2F8] focus:outline-none focus:border-[#2F5A45] dark:focus:border-[#8CB5F0]"
                      required
                    />
                  </div>
                </div>

                <div className="flex items-center justify-end gap-3 pt-2 border-t border-[#E6E0D6] dark:border-[#203049]">
                  <button
                    type="submit"
                    className="px-5 py-2 rounded-full bg-[#2F5A45] hover:bg-[#244836] text-[#FAF8F4] dark:bg-[#8CB5F0] dark:hover:bg-[#A6C7F5] dark:text-[#0C1422] text-xs font-medium flex items-center gap-1.5 shadow-sm"
                  >
                    <Save className="w-3.5 h-3.5" />
                    <span>Apply Publication Changes</span>
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}

        {/* ==================================================== */}
        {/* TAB 4: ADMIN PASSCODE                                */}
        {/* ==================================================== */}
        {activeTab === "security" && (
          <div className="space-y-6">
            <div className="p-6 rounded-lg bg-white dark:bg-[#121C2E] border border-[#E6E0D6] dark:border-[#22324A] space-y-4">
              <div className="border-b border-[#E6E0D6] dark:border-[#203049] pb-3">
                <span className="text-[10px] font-mono uppercase tracking-widest text-[#635E56] dark:text-[#9CB0CA] font-bold">
                  ADMIN PASSCODE & CREDENTIALS
                </span>
                <h3 className="font-serif text-xl font-bold text-[#1C1917] dark:text-[#EDF2F8]">Update Admin Passcode</h3>
                <p className="text-xs text-[#635E56] dark:text-[#9CB0CA] mt-1">
                  Change the root administrative access code for the on-site desk.
                </p>
              </div>

              {passMsg && (
                <div className="p-3 rounded-md bg-emerald-100 dark:bg-emerald-950/60 border border-emerald-400 text-emerald-800 dark:text-emerald-300 text-xs font-mono">
                  {passMsg}
                </div>
              )}

              <form onSubmit={handleUpdatePassword} className="space-y-4 max-w-md">
                <div>
                  <label className="block text-[10px] font-mono uppercase tracking-widest text-[#635E56] dark:text-[#9CB0CA] font-bold mb-1">
                    New Admin Passcode
                  </label>
                  <input
                    type="password"
                    value={newPass}
                    onChange={(e) => setNewPass(e.target.value)}
                    placeholder="Enter at least 4 characters..."
                    className="w-full px-3 py-2 rounded-md bg-[#FAF8F4] dark:bg-[#0C1422] border border-[#DFD8CC] dark:border-[#24344E] font-mono text-xs text-[#1C1917] dark:text-[#EDF2F8] focus:outline-none focus:border-[#2F5A45] dark:focus:border-[#8CB5F0]"
                    required
                  />
                  <p className="text-[10px] font-mono text-[#8A8378] dark:text-[#7E94B2] mt-1">Current default passcode: <code>paen123</code></p>
                </div>

                <button
                  type="submit"
                  className="px-5 py-2 rounded-full bg-[#2F5A45] hover:bg-[#244836] text-[#FAF8F4] dark:bg-[#8CB5F0] dark:hover:bg-[#A6C7F5] dark:text-[#0C1422] text-xs font-medium"
                >
                  Update Passcode
                </button>
              </form>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
