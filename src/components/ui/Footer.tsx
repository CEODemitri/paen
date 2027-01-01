import React, { useCallback, useEffect, useRef, useState } from "react";
import dayWideImg from "../../assets/images/huemour_footer_day_wide_1798817042602.jpg";
import nightWideImg from "../../assets/images/huemour_footer_night_wide_1798817041256.jpg";
import dayMobileImg from "../../assets/images/huemour_footer_day_mobile_1798817043164.jpg";
import nightMobileImg from "../../assets/images/huemour_footer_night_mobile_1798817043705.jpg";

export type FooterTarget = "journal" | "notebook" | "qa" | "support" | "videos" | "shop";
export type SkyMode = "day" | "night";

interface FooterProps {
  onNavigate?: (target: FooterTarget) => void;
  skyMode: SkyMode;
  clockDate: Date;
  isManualOverride: boolean;
  onToggleSky: () => void;
  onResetToClock: () => void;
}

interface TwinkleStar {
  x: number;
  y: number;
  size: number;
  phase: number;
  speed: number;
}

interface SunMote {
  x: number;
  y: number;
  radius: number;
  vy: number;
  vx: number;
  alpha: number;
  phase: number;
}

interface FlyingOrb {
  startX: number;
  startY: number;
  ctrlX: number;
  ctrlY: number;
  endX: number;
  endY: number;
  startedAt: number;
  duration: number;
  toMode: SkyMode;
}

function formatLocalTime(date: Date): string {
  return date.toLocaleTimeString([], { hour: "numeric", minute: "2-digit" });
}

function easeInOutCubic(t: number): number {
  return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
}

export default function Footer({
  onNavigate,
  skyMode,
  clockDate,
  isManualOverride,
  onToggleSky,
  onResetToClock,
}: FooterProps) {
  const [isTransitioning, setIsTransitioning] = useState(false);
  const [duskFlash, setDuskFlash] = useState(false);
  const [haloLit, setHaloLit] = useState(false);
  const [inView, setInView] = useState(false);
  const [reducedMotion, setReducedMotion] = useState(false);

  const [email, setEmail] = useState("");
  const [subscribed, setSubscribed] = useState(false);

  const footerRef = useRef<HTMLElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const emblemRef = useRef<HTMLSpanElement>(null);
  const orbRef = useRef<FlyingOrb | null>(null);
  const starsRef = useRef<TwinkleStar[]>([]);
  const motesRef = useRef<SunMote[]>([]);
  const transitionTimerRef = useRef<number | null>(null);
  const haloTimerRef = useRef<number | null>(null);
  const duskTimerRef = useRef<number | null>(null);

  const isNight = skyMode === "night";
  const isNightRef = useRef(isNight);
  isNightRef.current = isNight;

  useEffect(() => {
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    const sync = () => {
      setReducedMotion(mq.matches);
      if (mq.matches) setInView(true);
    };
    sync();
    mq.addEventListener("change", sync);
    return () => mq.removeEventListener("change", sync);
  }, []);

  useEffect(() => {
    const el = footerRef.current;
    if (!el || reducedMotion) {
      setInView(true);
      return;
    }
    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((entry) => entry.isIntersecting)) {
          setInView(true);
          observer.disconnect();
        }
      },
      { threshold: 0.15 }
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, [reducedMotion]);

  useEffect(() => {
    starsRef.current = Array.from({ length: 22 }, (_, i) => ({
      x: ((i * 37.3) % 94) / 100 + 0.03,
      y: ((i * 23.7) % 52) / 100 + 0.04,
      size: 1.5 + (i % 4) * 0.7,
      phase: (i * 1.37) % (Math.PI * 2),
      speed: 0.0011 + (i % 5) * 0.00035,
    }));

    motesRef.current = Array.from({ length: 9 }, (_, i) => ({
      x: 0.35 + ((i * 19.1) % 60) / 100,
      y: 0.48 + ((i * 27.9) % 44) / 100,
      radius: 1.4 + (i % 3) * 0.85,
      vy: 0.000018 + (i % 3) * 0.000008,
      vx: (i % 2 === 0 ? 1 : -1) * 0.000009,
      alpha: 0.18 + (i % 3) * 0.07,
      phase: i * 1.9,
    }));
  }, []);

  useEffect(() => {
    if (reducedMotion) return;
    const canvas = canvasRef.current;
    const footer = footerRef.current;
    if (!canvas || !footer) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    let rafId = 0;
    let width = 0;
    let height = 0;

    const resize = () => {
      const rect = footer.getBoundingClientRect();
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      width = rect.width;
      height = rect.height;
      canvas.width = Math.max(1, Math.floor(width * dpr));
      canvas.height = Math.max(1, Math.floor(height * dpr));
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    resize();
    const ro = new ResizeObserver(resize);
    ro.observe(footer);

    const drawFourPointStar = (cx: number, cy: number, r: number, alpha: number) => {
      ctx.save();
      ctx.translate(cx, cy);
      ctx.fillStyle = `rgba(235, 242, 255, ${alpha.toFixed(3)})`;
      ctx.beginPath();
      ctx.moveTo(0, -r * 1.9);
      ctx.quadraticCurveTo(0, 0, r * 1.9, 0);
      ctx.quadraticCurveTo(0, 0, 0, r * 1.9);
      ctx.quadraticCurveTo(0, 0, -r * 1.9, 0);
      ctx.quadraticCurveTo(0, 0, 0, -r * 1.9);
      ctx.closePath();
      ctx.fill();
      ctx.restore();
    };

    const render = (now: number) => {
      ctx.clearRect(0, 0, width, height);

      if (isNightRef.current) {
        for (const s of starsRef.current) {
          const twinkle = 0.22 + 0.78 * (0.5 + 0.5 * Math.sin(now * s.speed + s.phase));
          drawFourPointStar(s.x * width, s.y * height, s.size, twinkle * 0.72);
        }
      } else {
        for (const m of motesRef.current) {
          m.y -= m.vy * 16;
          m.x += Math.sin(now * 0.0005 + m.phase) * m.vx * 16;
          if (m.y < 0.34) {
            m.y = 0.92;
            m.x = 0.35 + (Math.sin(now + m.phase) + 1) * 0.3;
          }
          const pulse = 0.55 + 0.45 * Math.sin(now * 0.0012 + m.phase);
          ctx.beginPath();
          ctx.arc(m.x * width, m.y * height, m.radius, 0, Math.PI * 2);
          ctx.fillStyle = `rgba(255, 241, 204, ${(m.alpha * pulse).toFixed(3)})`;
          ctx.fill();
        }
      }

      const orb = orbRef.current;
      if (orb) {
        const rawT = (now - orb.startedAt) / orb.duration;
        if (rawT >= 1) {
          orbRef.current = null;
          setHaloLit(true);
          if (haloTimerRef.current) window.clearTimeout(haloTimerRef.current);
          haloTimerRef.current = window.setTimeout(() => setHaloLit(false), 900);
        } else {
          const t = easeInOutCubic(Math.max(0, rawT));
          const inv = 1 - t;
          const x = inv * inv * orb.startX + 2 * inv * t * orb.ctrlX + t * t * orb.endX;
          const y = inv * inv * orb.startY + 2 * inv * t * orb.ctrlY + t * t * orb.endY;
          const coreSize = 2.6 + Math.sin(rawT * Math.PI) * 3.6;
          const haloRadius = coreSize * 6.2;

          const grad = ctx.createRadialGradient(x, y, 0, x, y, haloRadius);
          if (orb.toMode === "night") {
            grad.addColorStop(0, "rgba(244, 248, 255, 0.98)");
            grad.addColorStop(0.28, "rgba(182, 208, 255, 0.55)");
            grad.addColorStop(1, "rgba(120, 160, 235, 0)");
          } else {
            grad.addColorStop(0, "rgba(255, 252, 238, 0.98)");
            grad.addColorStop(0.28, "rgba(255, 214, 130, 0.58)");
            grad.addColorStop(1, "rgba(255, 180, 90, 0)");
          }

          ctx.fillStyle = grad;
          ctx.beginPath();
          ctx.arc(x, y, haloRadius, 0, Math.PI * 2);
          ctx.fill();

          ctx.fillStyle = "rgba(255, 255, 255, 0.96)";
          ctx.beginPath();
          ctx.arc(x, y, coreSize, 0, Math.PI * 2);
          ctx.fill();
        }
      }

      rafId = window.requestAnimationFrame(render);
    };

    rafId = window.requestAnimationFrame(render);
    return () => {
      window.cancelAnimationFrame(rafId);
      ro.disconnect();
    };
  }, [reducedMotion]);

  useEffect(() => {
    return () => {
      if (transitionTimerRef.current) window.clearTimeout(transitionTimerRef.current);
      if (haloTimerRef.current) window.clearTimeout(haloTimerRef.current);
      if (duskTimerRef.current) window.clearTimeout(duskTimerRef.current);
    };
  }, []);

  const handleToggleSky = useCallback(() => {
    if (isTransitioning) return;
    const nextMode: SkyMode = skyMode === "day" ? "night" : "day";

    if (reducedMotion) {
      onToggleSky();
      return;
    }

    setIsTransitioning(true);
    setDuskFlash(true);
    if (duskTimerRef.current) window.clearTimeout(duskTimerRef.current);
    duskTimerRef.current = window.setTimeout(() => setDuskFlash(false), 750);

    const footer = footerRef.current;
    const emblem = emblemRef.current;
    if (footer && emblem) {
      const fRect = footer.getBoundingClientRect();
      const eRect = emblem.getBoundingClientRect();
      const isNarrow = fRect.width < 640;

      const startX = fRect.width * (isNarrow ? 0.78 : 0.72);
      const startY = fRect.height * (isNarrow ? 0.22 : 0.26);
      const endX = eRect.left - fRect.left + eRect.width / 2;
      const endY = eRect.top - fRect.top + eRect.height / 2;

      orbRef.current = {
        startX,
        startY,
        ctrlX: (startX + endX) * 0.52,
        ctrlY: Math.min(startY, endY) - Math.min(64, fRect.height * 0.12),
        endX,
        endY,
        startedAt: performance.now(),
        duration: 820,
        toMode: nextMode,
      };
    }

    onToggleSky();

    if (transitionTimerRef.current) window.clearTimeout(transitionTimerRef.current);
    transitionTimerRef.current = window.setTimeout(() => {
      setIsTransitioning(false);
    }, 880);
  }, [isTransitioning, onToggleSky, reducedMotion, skyMode]);

  const handleSubscribe = (e: React.FormEvent) => {
    e.preventDefault();
    if (!email.trim()) return;
    setSubscribed(true);
    setEmail("");
    window.setTimeout(() => setSubscribed(false), 5000);
  };

  const handleLink = (target: FooterTarget) => {
    if (onNavigate) {
      onNavigate(target);
    } else if (target === "shop") {
      window.dispatchEvent(new CustomEvent("paen_navigate", { detail: "shop" }));
    }
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const primaryLinks: { label: string; target: FooterTarget }[] = [
    { label: "Journal", target: "journal" },
    { label: "Notebook", target: "notebook" },
    { label: "Q&A", target: "qa" },
    { label: "Support", target: "support" },
  ];

  const moreLinks: { label: string; target: FooterTarget }[] = [
    { label: "Short Films", target: "videos" },
    { label: "Books & Gatherings", target: "shop" },
  ];

  const revealClass = (delayClass: string) =>
    reducedMotion
      ? ""
      : `transition-[opacity,transform] duration-[850ms] ease-[cubic-bezier(0.16,1,0.3,1)] ${delayClass} ${
          inView ? "opacity-100 translate-y-0" : "opacity-0 translate-y-3"
        }`;

  return (
    <footer
      ref={footerRef}
      id="editorial-footer"
      className="relative w-full min-h-[58svh] sm:min-h-[60svh] mt-10 overflow-hidden flex flex-col justify-between text-white bg-[#0B1422]"
    >
      {/* PHOTOREALISTIC DAY SCENE — Red Cheetah with Black Spots under Sun */}
      <div
        aria-hidden="true"
        className={`absolute inset-0 transition-opacity duration-[1100ms] ease-[cubic-bezier(0.16,1,0.3,1)] ${
          isNight ? "opacity-0 pointer-events-none" : "opacity-100"
        }`}
      >
        <img
          src={dayWideImg}
          alt=""
          draggable={false}
          className="hidden sm:block w-full h-full object-cover object-[center_82%]"
        />
        <img
          src={dayMobileImg}
          alt=""
          draggable={false}
          className="sm:hidden w-full h-full object-cover object-[center_88%]"
        />
      </div>

      {/* PHOTOREALISTIC NIGHT / BEDTIME SCENE — Blue Tiger with White Stripes under Crescent Moon */}
      <div
        aria-hidden="true"
        className={`absolute inset-0 transition-opacity duration-[1100ms] ease-[cubic-bezier(0.16,1,0.3,1)] ${
          isNight ? "opacity-100" : "opacity-0 pointer-events-none"
        }`}
      >
        <img
          src={nightWideImg}
          alt=""
          draggable={false}
          className="hidden sm:block w-full h-full object-cover object-[center_82%]"
        />
        <img
          src={nightMobileImg}
          alt=""
          draggable={false}
          className="sm:hidden w-full h-full object-cover object-[center_88%]"
        />
      </div>

      {/* Brief subtle warm dusk veil passing during Day ↔ Night transitions */}
      <div
        aria-hidden="true"
        className={`absolute inset-0 pointer-events-none bg-gradient-to-b from-[#6B3C2A]/40 via-[#3B2645]/25 to-transparent transition-opacity duration-700 ${
          duskFlash ? "opacity-100" : "opacity-0"
        }`}
      />

      {/* Strong measured scrim on upper zone so white copy reads effortlessly even over the bright daytime sun */}
      <div
        aria-hidden="true"
        className={`absolute inset-0 pointer-events-none transition-opacity duration-[1100ms] ${
          isNight
            ? "bg-gradient-to-b from-[#050A14]/85 via-[#091224]/45 to-[#060C18]/45"
            : "bg-[linear-gradient(to_bottom,rgba(6,22,36,0.90)_0%,rgba(8,28,44,0.72)_40%,rgba(10,32,48,0.22)_72%,rgba(14,22,12,0.52)_100%)]"
        }`}
      />

      {/* Atmospheric Canvas: Twinkling stars at night, drifting sun motes by day, and transition light orb */}
      <canvas
        ref={canvasRef}
        aria-hidden="true"
        className="absolute inset-0 w-full h-full pointer-events-none z-10"
      />

      {/* Upper Editorial Content Sitting Clearly Over the Sky */}
      <div className="relative z-20 w-full max-w-7xl mx-auto px-6 sm:px-10 lg:px-14 pt-9 sm:pt-12 lg:pt-14 [text-shadow:0_1px_10px_rgba(4,14,24,0.62)]">
        <div className="grid grid-cols-2 lg:grid-cols-12 gap-x-8 gap-y-7 items-start">
          {/* Brand Column — Wordmark acts as the Sun / Crescent Moon toggle */}
          <div className={`col-span-2 lg:col-span-4 space-y-3 ${revealClass("delay-0")}`}>
            <button
              type="button"
              onClick={handleToggleSky}
              aria-pressed={isNight}
              aria-label={
                isNight
                  ? "Switch sky and site to day mode"
                  : "Switch sky and site to bedtime mode"
              }
              title={isNight ? "Switch to morning light" : "Switch to bedtime"}
              className="group inline-flex items-baseline font-serif text-[2.65rem] sm:text-[3.15rem] leading-none tracking-[-0.015em] text-white cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/80 focus-visible:ring-offset-4 focus-visible:ring-offset-transparent rounded-sm active:scale-[0.98] transition-transform"
            >
              <span>Huem</span>
              <span
                ref={emblemRef}
                className="relative inline-flex items-center justify-center mx-[0.03em] translate-y-[0.04em] w-[0.68em] h-[0.68em] transition-transform duration-200 group-active:scale-95"
              >
                <span
                  aria-hidden="true"
                  className={`absolute -inset-2.5 rounded-full blur-md pointer-events-none transition-opacity duration-[900ms] ${
                    isNight ? "bg-[#CFE0FF]" : "bg-[#FFE7A8]"
                  } ${haloLit ? "opacity-90" : "opacity-0 group-hover:opacity-40"}`}
                />
                {isNight ? (
                  <svg
                    viewBox="0 0 40 40"
                    className="relative w-full h-full overflow-visible drop-shadow-[0_0_8px_rgba(210,228,255,0.5)]"
                    aria-hidden="true"
                  >
                    <circle
                      cx="20"
                      cy="20"
                      r="16.5"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="2.3"
                      opacity="0.95"
                    />
                    <path
                      d="M23.5 11.5 A9.5 9.5 0 1 0 28.5 25.5 A7.5 7.5 0 1 1 23.5 11.5 Z"
                      fill="currentColor"
                    />
                  </svg>
                ) : (
                  <svg
                    viewBox="0 0 40 40"
                    className="relative w-full h-full overflow-visible group-hover:drop-shadow-[0_0_8px_rgba(255,235,175,0.75)] transition-[filter] duration-300"
                    aria-hidden="true"
                  >
                    <circle
                      cx="20"
                      cy="20"
                      r="11.5"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="2.6"
                    />
                    <circle cx="20" cy="20" r="3.6" fill="currentColor" />
                    <g stroke="currentColor" strokeWidth="2.2" strokeLinecap="round">
                      <line x1="20" y1="2.2" x2="20" y2="5.4" />
                      <line x1="20" y1="34.6" x2="20" y2="37.8" />
                      <line x1="2.2" y1="20" x2="5.4" y2="20" />
                      <line x1="34.6" y1="20" x2="37.8" y2="20" />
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

            <p className="text-[14px] sm:text-[15px] leading-relaxed text-white/95 max-w-[300px]">
              Independent journalism sharing wisdom, clear thinking, and grounded knowledge — free for every reader.
            </p>

            <div className="pt-0.5 flex flex-wrap items-center gap-x-2 gap-y-1 text-[12.5px] text-white/90 tabular-nums">
              <span>{isNight ? "Bedtime" : "Daylight"}</span>
              <span aria-hidden="true" className="opacity-60">·</span>
              <span>{formatLocalTime(clockDate)}</span>
              <span aria-hidden="true" className="opacity-60">·</span>
              <button
                type="button"
                onClick={handleToggleSky}
                className="underline decoration-white/60 underline-offset-4 hover:decoration-white text-white font-medium transition-colors"
              >
                {isNight ? "Switch to day" : "Switch to night"}
              </button>
              {isManualOverride && (
                <>
                  <span aria-hidden="true" className="opacity-60">·</span>
                  <button
                    type="button"
                    onClick={onResetToClock}
                    className="underline decoration-white/40 underline-offset-4 hover:decoration-white text-white/90 transition-colors"
                  >
                    Match clock
                  </button>
                </>
              )}
            </div>
          </div>

          {/* Explore Links */}
          <div className={`col-span-1 lg:col-span-2 space-y-3 ${revealClass("delay-75")}`}>
            <h4 className="font-serif text-[1.45rem] leading-none text-white font-medium tracking-tight">
              Explore
            </h4>
            <ul className="space-y-2.5 text-[14.5px] text-white/95">
              {primaryLinks.map((link) => (
                <li key={link.target}>
                  <button
                    type="button"
                    onClick={() => handleLink(link.target)}
                    className="group relative inline-block text-left py-0.5 transition-colors hover:text-white"
                  >
                    {link.label}
                    <span
                      aria-hidden="true"
                      className="block h-[1.5px] bg-white origin-right scale-x-0 transition-transform duration-300 ease-out group-hover:origin-left group-hover:scale-x-100"
                    />
                  </button>
                </li>
              ))}
            </ul>
          </div>

          {/* Editions Links */}
          <div className={`col-span-1 lg:col-span-2 space-y-3 ${revealClass("delay-150")}`}>
            <h4 className="font-serif text-[1.45rem] leading-none text-white font-medium tracking-tight">
              Editions
            </h4>
            <ul className="space-y-2.5 text-[14.5px] text-white/95">
              {moreLinks.map((link) => (
                <li key={link.target}>
                  <button
                    type="button"
                    onClick={() => handleLink(link.target)}
                    className="group relative inline-block text-left py-0.5 transition-colors hover:text-white"
                  >
                    {link.label}
                    <span
                      aria-hidden="true"
                      className="block h-[1.5px] bg-white origin-right scale-x-0 transition-transform duration-300 ease-out group-hover:origin-left group-hover:scale-x-100"
                    />
                  </button>
                </li>
              ))}
            </ul>
          </div>

          {/* Quiet Weekly Letter */}
          <div className={`col-span-2 lg:col-span-4 space-y-3 ${revealClass("delay-200")}`}>
            <h4 className="font-serif text-[1.45rem] leading-none text-white font-medium tracking-tight">
              A quiet weekly letter
            </h4>
            <p className="text-[13.5px] leading-relaxed text-white/95 max-w-sm">
              One thoughtful essay delivered gently each week. No noise, no clutter.
            </p>
            <form
              onSubmit={handleSubscribe}
              className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2 max-w-sm pt-0.5"
            >
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="Your email address"
                className="flex-1 min-h-[42px] px-4 py-2 rounded-full bg-[#091A2B]/60 backdrop-blur-md border border-white/40 text-sm text-white placeholder-white/80 focus:outline-none focus:border-white transition-colors"
              />
              <button
                type="submit"
                className="min-h-[42px] px-5 py-2 rounded-full bg-[#FAF8F4] hover:bg-white text-[#1C1917] text-sm font-medium transition-colors shrink-0 whitespace-nowrap [text-shadow:none]"
              >
                {subscribed ? "Subscribed" : "Subscribe"}
              </button>
            </form>
            {subscribed && (
              <p className="text-xs text-white/95">
                Thank you — you’re on the list for our next letter.
              </p>
            )}
          </div>
        </div>
      </div>

      {/* Bottom Copyright Quietly Resting Across the Grassy Foreground */}
      <div className="relative z-20 w-full max-w-7xl mx-auto px-6 sm:px-10 lg:px-14 pb-5 sm:pb-6 pt-16 sm:pt-24 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-1.5 text-[12.5px] text-white/90 [text-shadow:0_1px_6px_rgba(0,0,0,0.75)]">
        <span className="tabular-nums">
          © {new Date().getFullYear()} Huemour. All rights reserved.
        </span>
        <span>
          {isNight ? "Rest softly under the moon." : "Written in daylight for curious minds."}
        </span>
      </div>
    </footer>
  );
}

export { Footer };
