import { useState, useRef, useEffect } from "react";
import { Category, User as UserType } from "../types";
import { BookMarked, Feather, ShieldCheck, LogOut, ChevronDown } from "lucide-react";

interface EditorialHeaderProps {
  currentCategory: Category | "all" | "saved" | "videos";
  setCategory: (cat: Category | "all" | "saved" | "videos") => void;
  bookmarksCount: number;
  onAdminToggle: () => void;
  isAdminMode: boolean;
  onOpenAuth: () => void;
  currentUser: UserType | null;
  onLogout: () => void;
  onOpenAuthorDesk: () => void;
  isAuthorMode: boolean;
  onNavigateToShop: () => void;
  isShopMode?: boolean;
}

export default function EditorialHeader({
  currentCategory,
  setCategory,
  bookmarksCount,
  onAdminToggle,
  isAdminMode,
  onOpenAuth,
  currentUser,
  onLogout,
  onOpenAuthorDesk,
  isAuthorMode,
  onNavigateToShop,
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

  const navItems: {
    id: string;
    label: string;
    active: boolean;
    onClick: () => void;
  }[] = [
    {
      id: "nav-journal",
      label: "Journal",
      active: !isShopMode && !isAdminMode && !isAuthorMode && currentCategory !== "videos" && currentCategory !== "saved",
      onClick: () => setCategory("all"),
    },
    {
      id: "nav-videos",
      label: "Films",
      active: !isShopMode && !isAdminMode && !isAuthorMode && currentCategory === "videos",
      onClick: () => setCategory("videos"),
    },
    {
      id: "nav-saved",
      label: bookmarksCount > 0 ? `Saved (${bookmarksCount})` : "Saved",
      active: !isShopMode && !isAdminMode && !isAuthorMode && currentCategory === "saved",
      onClick: () => setCategory("saved"),
    },
    {
      id: "nav-shop",
      label: "Shop",
      active: Boolean(isShopMode),
      onClick: onNavigateToShop,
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
          onClick={() => setCategory("all")}
          className="font-serif text-2xl sm:text-[1.65rem] font-semibold tracking-tight text-[#1C1917] hover:text-[#2F5A45] transition-colors whitespace-nowrap shrink-0"
        >
          Huemour
        </button>

        {/* Center: Concise single-line navigation links */}
        <nav aria-label="Primary" className="hidden sm:flex items-center gap-7 lg:gap-9">
          {navItems.map((item) => (
            <button
              key={item.id}
              id={item.id}
              onClick={item.onClick}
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
                <span className="max-w-[110px] truncate">{currentUser.name}</span>
                <ChevronDown className="w-3.5 h-3.5 text-[#635E56]" />
              </button>

              {menuOpen && (
                <div className="absolute right-0 mt-2 w-48 bg-white border border-[#E6E0D6] rounded-md shadow-lg py-1.5 z-50 text-[13px]">
                  <button
                    onClick={() => {
                      setCategory("saved");
                      setMenuOpen(false);
                    }}
                    className="w-full px-3.5 py-2 text-left text-[#1C1917] hover:bg-[#F3EFE7] flex items-center gap-2"
                  >
                    <BookMarked className="w-3.5 h-3.5 text-[#635E56]" />
                    Saved ({bookmarksCount})
                  </button>

                  {currentUser.role === "author" && currentUser.status === "approved" && (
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
            onClick={item.onClick}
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
