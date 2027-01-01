import { useState, useRef, useEffect } from "react";
import { User as UserType } from "../types";
import { isUserSupporter } from "../lib/db";
import { SkyMode } from "./ui/Footer";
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
  skyMode: SkyMode;
  clockDate: Date;
  isManualOverride: boolean;
  onToggleSky: () => void;
  onResetToClock?: () => void;
}

function formatClock(date: Date): string {
  return date.toLocaleTimeString([], { hour: "numeric", minute: "2-digit" });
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
  skyMode,
  clockDate,
  isManualOverride,
  onToggleSky,
}: EditorialHeaderProps) {
  const [menuOpen, setMenuOpen] = useState(false);
  const [duskSweep, setDuskSweep] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);
  const prevSkyRef = useRef<SkyMode>(skyMode);
  const sweepTimerRef = useRef<number | null>(null);

  const isNight = skyMode === "night";

  // Trigger a brief warm horizon dusk shimmer whenever sky mode changes
  useEffect(() => {
    if (prevSkyRef.current === skyMode) return;
    prevSkyRef.current = skyMode;
    setDuskSweep(true);
    if (sweepTimerRef.current) window.clearTimeout(sweepTimerRef.current);
    sweepTimerRef.current = window.setTimeout(() => setDuskSweep(false), 750);
  }, [skyMode]);

  useEffect(() => {
    return () => {
      if (sweepTimerRef.current) window.clearTimeout(sweepTimerRef.current);
    };
  }, []);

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
      className={`sticky top-0 z-40 w-full overflow-visible backdrop-blur-xl transition-colors duration-700 ${
        isNight
          ? "bg-[#0B1424]/90 text-[#EDF2F8] shadow-[0_1px_0_rgba(140,181,240,0.16),0_12px_32px_rgba(3,8,18,0.42)]"
          : "bg-[#FAF8F4]/90 text-[#1C1917] shadow-[0_1px_0_rgba(186,132,84,0.22),0_10px_28px_rgba(68,46,24,0.04)]"
      }`}
    >
      {/* Subtle atmospheric sky wash behind the navbar (sunlit russet warmth by day, moonlit indigo starlight by night) */}
      <div
        aria-hidden="true"
        className={`pointer-events-none absolute inset-0 overflow-hidden transition-opacity duration-700 ${
          isNight ? "opacity-100" : "opacity-0"
        }`}
      >
        <div className="absolute -top-10 left-[8%] w-64 h-28 rounded-full bg-[#3A68B4]/20 blur-2xl" />
        <div className="absolute -top-12 right-[12%] w-72 h-28 rounded-full bg-[#8CB5F0]/15 blur-3xl" />
        <span className="absolute top-3 left-[18%] w-[2px] h-[2px] rounded-full bg-[#E6F0FF]/50" />
        <span className="absolute top-5 left-[42%] w-[1.5px] h-[1.5px] rounded-full bg-[#CFE0FF]/40" />
        <span className="absolute top-2.5 right-[27%] w-[2px] h-[2px] rounded-full bg-[#E6F0FF]/45" />
        <span className="absolute bottom-3 right-[11%] w-[1.5px] h-[1.5px] rounded-full bg-[#BFD6FA]/35" />
      </div>

      <div
        aria-hidden="true"
        className={`pointer-events-none absolute inset-0 overflow-hidden transition-opacity duration-700 ${
          isNight ? "opacity-0" : "opacity-100"
        }`}
      >
        <div className="absolute -top-12 left-[6%] w-72 h-28 rounded-full bg-[#F3C58A]/25 blur-3xl" />
        <div className="absolute -top-12 right-[10%] w-64 h-28 rounded-full bg-[#A8CBE0]/20 blur-3xl" />
      </div>

      {/* Brief twilight dusk shimmer passing smoothly during Day ↔ Bedtime switch */}
      <div
        aria-hidden="true"
        className={`pointer-events-none absolute inset-0 bg-gradient-to-r from-[#8E4C32]/25 via-[#4A325C]/20 to-[#244172]/25 transition-opacity duration-700 ${
          duskSweep ? "opacity-100" : "opacity-0"
        }`}
      />

      {/* Main Navbar Container */}
      <div className="relative z-10 max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-3 sm:gap-4">
        {/* Left: Huemour wordmark echoing the footer's Sun / Crescent Moon "o" */}
        <button
          id="main-masthead-title"
          type="button"
          onClick={() => onNavigateView("journal")}
          className={`group inline-flex items-baseline font-serif text-[1.55rem] sm:text-[1.75rem] font-semibold tracking-[-0.015em] whitespace-nowrap shrink-0 transition-colors duration-500 ${
            isNight
              ? "text-[#F2F6FC] hover:text-[#BFD6FA]"
              : "text-[#1C1917] hover:text-[#8C4A2B]"
          }`}
        >
          <span>Huem</span>
          <span
            aria-hidden="true"
            className="relative inline-flex items-center justify-center mx-[0.025em] translate-y-[0.06em] w-[0.66em] h-[0.66em]"
          >
            {/* Ambient halo behind the celestial O */}
            <span
              className={`absolute -inset-1.5 rounded-full blur-sm transition-all duration-700 ${
                isNight
                  ? "bg-[#9EC2F8]/35 group-hover:bg-[#BFD8FF]/55"
                  : "bg-[#E69D5C]/30 group-hover:bg-[#D97C3E]/45"
              }`}
            />
            {isNight ? (
              <svg
                viewBox="0 0 40 40"
                className="relative w-full h-full text-[#CFE0FF] overflow-visible transition-transform duration-700 ease-out group-hover:-rotate-12"
              >
                <circle
                  cx="20"
                  cy="20"
                  r="16.5"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2.4"
                  opacity="0.9"
                />
                <path
                  d="M23.5 11.5 A9.5 9.5 0 1 0 28.5 25.5 A7.5 7.5 0 1 1 23.5 11.5 Z"
                  fill="currentColor"
                />
              </svg>
            ) : (
              <svg
                viewBox="0 0 40 40"
                className="relative w-full h-full text-[#B85E31] overflow-visible transition-transform duration-700 ease-out group-hover:rotate-45"
              >
                <circle
                  cx="20"
                  cy="20"
                  r="11.2"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2.8"
                />
                <circle cx="20" cy="20" r="3.6" fill="currentColor" />
                <g stroke="currentColor" strokeWidth="2.3" strokeLinecap="round">
                  <line x1="20" y1="2.2" x2="20" y2="5.5" />
                  <line x1="20" y1="34.5" x2="20" y2="37.8" />
                  <line x1="2.2" y1="20" x2="5.5" y2="20" />
                  <line x1="34.5" y1="20" x2="37.8" y2="20" />
                  <line x1="7.4" y1="7.4" x2="9.7" y2="9.7" />
                  <line x1="30.3" y1="30.3" x2="32.6" y2="32.6" />
                  <line x1="32.6" y1="7.4" x2="30.3" y2="9.7" />
                  <line x1="9.7" y1="30.3" x2="7.4" y2="32.6" />
                </g>
              </svg>
            )}
          </span>
          <span>ur</span>
        </button>

        {/* Center: 4 calm editorial links with horizon underline & celestial glint */}
        <nav aria-label="Primary" className="hidden sm:flex items-center gap-7 lg:gap-9">
          {navItems.map((item) => (
            <button
              key={item.id}
              id={item.id}
              type="button"
              onClick={() => onNavigateView(item.view)}
              className={`group relative text-[14px] whitespace-nowrap py-1.5 transition-colors duration-500 ${
                item.active
                  ? isNight
                    ? "text-[#F2F6FC] font-medium"
                    : "text-[#1C1917] font-medium"
                  : isNight
                  ? "text-[#A7B9D4] hover:text-[#F2F6FC]"
                  : "text-[#5D554B] hover:text-[#1C1917]"
              }`}
            >
              {item.label}
              {/* Tapered horizon indicator */}
              <span
                aria-hidden="true"
                className={`absolute -bottom-0.5 left-1/2 -translate-x-1/2 h-[1.5px] rounded-full transition-all duration-500 ease-out ${
                  item.active
                    ? isNight
                      ? "w-full bg-gradient-to-r from-transparent via-[#8CB5F0] to-transparent opacity-100"
                      : "w-full bg-gradient-to-r from-transparent via-[#B85E31] to-transparent opacity-100"
                    : isNight
                    ? "w-0 group-hover:w-3/4 bg-gradient-to-r from-transparent via-[#8CB5F0]/70 to-transparent opacity-0 group-hover:opacity-100"
                    : "w-0 group-hover:w-3/4 bg-gradient-to-r from-transparent via-[#B85E31]/65 to-transparent opacity-0 group-hover:opacity-100"
                }`}
              />
              {/* Tiny sun/star pinpoint above active link */}
              <span
                aria-hidden="true"
                className={`absolute -top-0.5 left-1/2 -translate-x-1/2 rounded-full transition-all duration-500 ${
                  item.active
                    ? isNight
                      ? "w-1 h-1 bg-[#DCE9FF] shadow-[0_0_6px_rgba(174,205,255,0.9)] opacity-100 scale-100"
                      : "w-1 h-1 bg-[#C66B36] opacity-90 scale-100"
                    : "w-1 h-1 opacity-0 scale-0"
                }`}
              />
            </button>
          ))}
        </nav>

        {/* Right: Minimal Celestial Sky Toggle + Account / Sign In */}
        <div className="flex items-center gap-2 sm:gap-3 shrink-0">
          <button
            type="button"
            onClick={onToggleSky}
            aria-pressed={isNight}
            aria-label={isNight ? "Switch to daylight mode" : "Switch to bedtime mode"}
            title={`${isNight ? "Bedtime" : "Daylight"} · ${formatClock(clockDate)}${
              isManualOverride ? " (manual)" : ""
            } — click to switch`}
            className={`group inline-flex items-center gap-1.5 h-9 px-2.5 sm:px-3 rounded-full border text-[12px] tabular-nums transition-all duration-500 active:scale-95 ${
              isNight
                ? "border-[#2B4061] bg-[#132036]/80 text-[#CFE0FF] hover:border-[#8CB5F0]/70 hover:bg-[#192B47]"
                : "border-[#E3D8C8] bg-white/75 text-[#4E453B] hover:border-[#C67A4B]/60 hover:bg-white"
            }`}
          >
            <span className="relative flex items-center justify-center w-4 h-4">
              <span
                aria-hidden="true"
                className={`absolute inset-0 rounded-full blur-[5px] transition-opacity duration-500 ${
                  isNight
                    ? "bg-[#9EC2F8]/50 opacity-60 group-hover:opacity-100"
                    : "bg-[#E69D5C]/50 opacity-50 group-hover:opacity-90"
                }`}
              />
              {isNight ? (
                <svg
                  viewBox="0 0 24 24"
                  className="relative w-3.5 h-3.5 text-[#DCE9FF] transition-transform duration-700 group-hover:-rotate-12"
                  fill="currentColor"
                  aria-hidden="true"
                >
                  <path d="M15.4 3.2A8.8 8.8 0 1 0 20.8 16a7 7 0 1 1-5.4-12.8Z" />
                </svg>
              ) : (
                <svg
                  viewBox="0 0 24 24"
                  className="relative w-3.5 h-3.5 text-[#B85E31] transition-transform duration-700 group-hover:rotate-45"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                  aria-hidden="true"
                >
                  <circle cx="12" cy="12" r="4" fill="currentColor" stroke="none" />
                  <line x1="12" y1="2.5" x2="12" y2="5" />
                  <line x1="12" y1="19" x2="12" y2="21.5" />
                  <line x1="2.5" y1="12" x2="5" y2="12" />
                  <line x1="19" y1="12" x2="21.5" y2="12" />
                  <line x1="5.3" y1="5.3" x2="7.1" y2="7.1" />
                  <line x1="16.9" y1="16.9" x2="18.7" y2="18.7" />
                  <line x1="18.7" y1="5.3" x2="16.9" y2="7.1" />
                  <line x1="7.1" y1="16.9" x2="5.3" y2="18.7" />
                </svg>
              )}
            </span>
            <span className="hidden md:inline font-medium tracking-tight">
              {formatClock(clockDate)}
            </span>
          </button>

          {currentUser ? (
            <div className="relative" ref={menuRef}>
              <button
                type="button"
                onClick={() => setMenuOpen((prev) => !prev)}
                className={`flex items-center gap-2 px-3 py-1.5 h-9 rounded-full border text-[13px] font-medium transition-colors duration-500 whitespace-nowrap ${
                  isNight
                    ? "border-[#2B4061] bg-[#132036] text-[#EDF2F8] hover:border-[#8CB5F0]"
                    : "border-[#DDD5C8] bg-white text-[#1C1917] hover:border-[#B85E31]"
                }`}
              >
                <span className="max-w-[110px] truncate">{currentUser.name}</span>
                <ChevronDown
                  className={`w-3.5 h-3.5 ${isNight ? "text-[#A4B4CB]" : "text-[#635E56]"}`}
                />
              </button>

              {menuOpen && (
                <div
                  className={`absolute right-0 mt-2 w-52 border rounded-md shadow-xl py-1.5 z-50 text-[13px] transition-colors duration-300 ${
                    isNight
                      ? "bg-[#121E32] border-[#243857] text-[#EDF2F8]"
                      : "bg-white border-[#E6E0D6] text-[#1C1917]"
                  }`}
                >
                  {showSupporterHint && (
                    <div
                      className={`px-3.5 py-1.5 text-[11.5px] border-b mb-1 ${
                        isNight
                          ? "text-[#8CB5F0] border-[#203049]"
                          : "text-[#2F5A45] border-[#F2ECE2]"
                      }`}
                    >
                      Supporter
                    </div>
                  )}

                  <button
                    type="button"
                    onClick={() => {
                      onNavigateView("notebook");
                      setMenuOpen(false);
                    }}
                    className={`w-full px-3.5 py-2 text-left flex items-center gap-2 transition-colors ${
                      isNight ? "hover:bg-[#1B2B44]" : "hover:bg-[#F3EFE7]"
                    }`}
                  >
                    <BookMarked
                      className={`w-3.5 h-3.5 ${isNight ? "text-[#A4B4CB]" : "text-[#635E56]"}`}
                    />
                    Notebook
                  </button>

                  {canWrite && (
                    <button
                      type="button"
                      onClick={() => {
                        onOpenAuthorDesk();
                        setMenuOpen(false);
                      }}
                      className={`w-full px-3.5 py-2 text-left flex items-center gap-2 transition-colors ${
                        isNight ? "hover:bg-[#1B2B44]" : "hover:bg-[#F3EFE7]"
                      }`}
                    >
                      <Feather
                        className={`w-3.5 h-3.5 ${isNight ? "text-[#8CB5F0]" : "text-[#B85E31]"}`}
                      />
                      {isAuthorMode ? "Back to Journal" : "Writer Desk"}
                    </button>
                  )}

                  {currentUser.role === "admin" && (
                    <button
                      type="button"
                      onClick={() => {
                        onAdminToggle();
                        setMenuOpen(false);
                      }}
                      className={`w-full px-3.5 py-2 text-left flex items-center gap-2 transition-colors ${
                        isNight ? "hover:bg-[#1B2B44]" : "hover:bg-[#F3EFE7]"
                      }`}
                    >
                      <ShieldCheck
                        className={`w-3.5 h-3.5 ${isNight ? "text-[#8CB5F0]" : "text-[#2F5A45]"}`}
                      />
                      Admin Desk
                    </button>
                  )}

                  <div
                    className={`my-1 border-t ${isNight ? "border-[#203049]" : "border-[#EEE8DE]"}`}
                  />
                  <button
                    type="button"
                    onClick={() => {
                      onLogout();
                      setMenuOpen(false);
                    }}
                    className={`w-full px-3.5 py-2 text-left flex items-center gap-2 transition-colors ${
                      isNight
                        ? "text-[#A4B4CB] hover:bg-[#1B2B44] hover:text-[#EDF2F8]"
                        : "text-[#635E56] hover:bg-[#F3EFE7] hover:text-[#1C1917]"
                    }`}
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
              type="button"
              onClick={onOpenAuth}
              className={`px-4 h-9 rounded-full text-[13px] font-medium transition-colors duration-500 whitespace-nowrap ${
                isNight
                  ? "bg-[#8CB5F0] hover:bg-[#A6C7F5] text-[#0B1424]"
                  : "bg-[#2F5A45] hover:bg-[#244836] text-[#FAF8F4]"
              }`}
            >
              Sign In
            </button>
          )}
        </div>
      </div>

      {/* Compact mobile link row — stays seamlessly harmonized with the sky */}
      <nav
        aria-label="Mobile navigation"
        className={`relative z-10 sm:hidden border-t px-4 py-2 flex items-center justify-around text-[13px] transition-colors duration-700 ${
          isNight ? "border-[#20324D]" : "border-[#E9DFD1]"
        }`}
      >
        {navItems.map((item) => (
          <button
            key={item.id}
            type="button"
            onClick={() => onNavigateView(item.view)}
            className={`relative whitespace-nowrap px-2 py-0.5 transition-colors duration-500 ${
              item.active
                ? isNight
                  ? "text-[#DCE9FF] font-medium"
                  : "text-[#8C4A2B] font-medium"
                : isNight
                ? "text-[#9AB0CE]"
                : "text-[#635E56]"
            }`}
          >
            {item.label}
            {item.active && (
              <span
                aria-hidden="true"
                className={`absolute left-1 right-1 -bottom-0.5 h-[1.5px] rounded-full ${
                  isNight
                    ? "bg-gradient-to-r from-transparent via-[#8CB5F0] to-transparent"
                    : "bg-gradient-to-r from-transparent via-[#B85E31] to-transparent"
                }`}
              />
            )}
          </button>
        ))}
      </nav>

      {/* Luminous Horizon Hairline separating navbar from the journal */}
      <div
        aria-hidden="true"
        className={`pointer-events-none h-[1px] w-full transition-all duration-700 ${
          isNight
            ? "bg-gradient-to-r from-[#1A2B45] via-[#8CB5F0]/55 to-[#1A2B45]"
            : "bg-gradient-to-r from-[#E6DDD0] via-[#C98556]/45 to-[#E6DDD0]"
        }`}
      />
    </header>
  );
}
