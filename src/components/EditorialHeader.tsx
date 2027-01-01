import { useState, useRef, useEffect } from "react";
import { User as UserType } from "../types";
import { isUserSupporter } from "../lib/db";
import { BookMarked, Feather, ShieldCheck, LogOut, ChevronDown } from "lucide-react";

export type PrimaryView = "journal" | "notebook" | "qa" | "support" | "videos";

interface EditorialHeaderProps {
  activeView: PrimaryView;
  onNavigateView: (view: PrimaryView) => void;
  onAdminToggle: () => void;
  isAdminMode: boolean;
  onOpenAuth: () => void;
  currentUser: UserType | null;
  onLogout: () => void;
  onOpenAuthorDesk: () => void;
  isAuthorMode: boolean;
  isShopMode?: boolean;
}

export default function EditorialHeader({
  activeView,
  onNavigateView,
  onAdminToggle,
  isAdminMode,
  onOpenAuth,
  currentUser,
  onLogout,
  onOpenAuthorDesk,
  isAuthorMode,
  isShopMode,
}: EditorialHeaderProps) {
  const [menuOpen, setMenuOpen] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(e.target as Node)) {
        setMenuOpen(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const canWrite =
    Boolean(currentUser) &&
    (currentUser?.role === "admin" ||
      (currentUser?.role === "author" && currentUser?.status === "approved"));

  const showSupporterHint =
    Boolean(currentUser) && currentUser?.role === "user" && isUserSupporter(currentUser);

  const isOverlayMode = Boolean(isShopMode || isAdminMode || isAuthorMode);

  const navItems: {
    id: string;
    label: string;
    view: PrimaryView;
    active: boolean;
  }[] = [
    {
      id: "nav-journal",
      label: "Journal",
      view: "journal",
      active: !isOverlayMode && activeView === "journal",
    },
    {
      id: "nav-notebook",
      label: "Notebook",
      view: "notebook",
      active: !isOverlayMode && activeView === "notebook",
    },
    {
      id: "nav-qa",
      label: "Q&A",
      view: "qa",
      active: !isOverlayMode && activeView === "qa",
    },
    {
      id: "nav-support",
      label: "Support",
      view: "support",
      active: !isOverlayMode && activeView === "support",
    },
  ];

  return (
    <header
      id="editorial-header"
      className="sticky top-0 z-40 w-full bg-[#FAF8F4]/95 backdrop-blur-md border-b border-[#E6E0D6]"
    >
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-4">
        {/* Left: Calm serif brand wordmark */}
        <button
          id="main-masthead-title"
          onClick={() => onNavigateView("journal")}
          className="font-serif text-2xl sm:text-[1.65rem] font-semibold tracking-tight text-[#1C1917] hover:text-[#2F5A45] transition-colors whitespace-nowrap shrink-0"
        >
          Huemour
        </button>

        {/* Center: 4 concise single-line navigation links */}
        <nav aria-label="Primary" className="hidden sm:flex items-center gap-7 lg:gap-9">
          {navItems.map((item) => (
            <button
              key={item.id}
              id={item.id}
              onClick={() => onNavigateView(item.view)}
              className={`relative text-[14px] whitespace-nowrap transition-colors py-1 ${
                item.active
                  ? "text-[#1C1917] font-medium"
                  : "text-[#635E56] hover:text-[#1C1917]"
              }`}
            >
              {item.label}
              {item.active && (
                <span className="absolute left-0 right-0 -bottom-[1px] h-[1.5px] bg-[#2F5A45]" />
              )}
            </button>
          ))}
        </nav>

        {/* Right: Single primary action or compact account menu */}
        <div className="flex items-center gap-2 shrink-0">
          {currentUser ? (
            <div className="relative" ref={menuRef}>
              <button
                onClick={() => setMenuOpen((prev) => !prev)}
                className="flex items-center gap-2 px-3 py-1.5 rounded-full border border-[#DDD5C8] bg-white text-[13px] font-medium text-[#1C1917] hover:border-[#2F5A45] transition-colors whitespace-nowrap"
              >
                <span className="max-w-[120px] truncate">{currentUser.name}</span>
                <ChevronDown className="w-3.5 h-3.5 text-[#635E56]" />
              </button>

              {menuOpen && (
                <div className="absolute right-0 mt-2 w-52 bg-white border border-[#E6E0D6] rounded-md shadow-lg py-1.5 z-50 text-[13px]">
                  {showSupporterHint && (
                    <div className="px-3.5 py-1.5 text-[11.5px] text-[#2F5A45] border-b border-[#F2ECE2] mb-1">
                      Supporter
                    </div>
                  )}

                  <button
                    onClick={() => {
                      onNavigateView("notebook");
                      setMenuOpen(false);
                    }}
                    className="w-full px-3.5 py-2 text-left text-[#1C1917] hover:bg-[#F3EFE7] flex items-center gap-2"
                  >
                    <BookMarked className="w-3.5 h-3.5 text-[#635E56]" />
                    Notebook
                  </button>

                  {canWrite && (
                    <button
                      onClick={() => {
                        onOpenAuthorDesk();
                        setMenuOpen(false);
                      }}
                      className="w-full px-3.5 py-2 text-left text-[#1C1917] hover:bg-[#F3EFE7] flex items-center gap-2"
                    >
                      <Feather className="w-3.5 h-3.5 text-[#2F5A45]" />
                      {isAuthorMode ? "Back to Journal" : "Writer Desk"}
                    </button>
                  )}

                  {currentUser.role === "admin" && (
                    <button
                      onClick={() => {
                        onAdminToggle();
                        setMenuOpen(false);
                      }}
                      className="w-full px-3.5 py-2 text-left text-[#1C1917] hover:bg-[#F3EFE7] flex items-center gap-2"
                    >
                      <ShieldCheck className="w-3.5 h-3.5 text-[#2F5A45]" />
                      Admin Desk
                    </button>
                  )}

                  <div className="my-1 border-t border-[#EEE8DE]" />
                  <button
                    onClick={() => {
                      onLogout();
                      setMenuOpen(false);
                    }}
                    className="w-full px-3.5 py-2 text-left text-[#635E56] hover:bg-[#F3EFE7] hover:text-[#1C1917] flex items-center gap-2"
                  >
                    <LogOut className="w-3.5 h-3.5" />
                    Sign Out
                  </button>
                </div>
              )}
            </div>
          ) : (
            <button
              id="btn-open-auth-modal"
              onClick={onOpenAuth}
              className="px-4 py-1.5 rounded-full bg-[#2F5A45] hover:bg-[#254937] text-[#FAF8F4] text-[13px] font-medium transition-colors whitespace-nowrap"
            >
              Sign In
            </button>
          )}
        </div>
      </div>

      {/* Compact mobile link row */}
      <nav
        aria-label="Mobile navigation"
        className="sm:hidden border-t border-[#EEE8DE] px-4 py-2 flex items-center justify-around text-[13px]"
      >
        {navItems.map((item) => (
          <button
            key={item.id}
            onClick={() => onNavigateView(item.view)}
            className={`whitespace-nowrap px-2 py-0.5 ${
              item.active ? "text-[#2F5A45] font-medium" : "text-[#635E56]"
            }`}
          >
            {item.label}
          </button>
        ))}
      </nav>
    </header>
  );
}
