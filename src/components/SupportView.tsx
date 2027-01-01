import React, { useState } from "react";
import { User } from "../types";
import { Check, Heart } from "lucide-react";

interface SupportViewProps {
  currentUser: User | null;
  isSupporter: boolean;
  onActivateSupporter: (amount: 1.99 | 2.99) => void;
  onCancelSupporter: () => void;
  onSendTip: (amount: number, message?: string) => void;
  onOpenAuth: () => void;
}

export default function SupportView({
  currentUser,
  isSupporter,
  onActivateSupporter,
  onCancelSupporter,
  onSendTip,
  onOpenAuth,
}: SupportViewProps) {
  const [selectedMonthly, setSelectedMonthly] = useState<1.99 | 2.99>(2.99);
  const [tipPreset, setTipPreset] = useState<number>(5);
  const [customTip, setCustomTip] = useState("");
  const [tipMessage, setTipMessage] = useState("");
  const [statusNotice, setStatusNotice] = useState("");

  const activeAmount = customTip ? parseFloat(customTip) : tipPreset;

  const notify = (msg: string) => {
    setStatusNotice(msg);
    setTimeout(() => setStatusNotice(""), 4000);
  };

  const handleJoinSupporter = () => {
    if (!currentUser) {
      onOpenAuth();
      return;
    }
    onActivateSupporter(selectedMonthly);
    notify(`Thank you! Supporter mode ($${selectedMonthly.toFixed(2)}/mo preview) is now active.`);
  };

  const handleTipSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const numeric = Number.isFinite(activeAmount) ? Math.min(Math.max(activeAmount, 1), 250) : 0;
    if (numeric < 1) return;
    onSendTip(Number(numeric.toFixed(2)), tipMessage.trim() || undefined);
    setTipMessage("");
    setCustomTip("");
    notify(`Thank you for your $${numeric.toFixed(2)} tip — it was recorded in preview mode.`);
  };

  const isStaff = currentUser?.role === "admin" || currentUser?.role === "author";

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-12 sm:py-16 space-y-16">
      {/* Header */}
      <div className="max-w-2xl">
        <p className="text-[12.5px] font-medium text-[#2F5A45] dark:text-[#8CB5F0] mb-3">Reader-supported journalism</p>
        <h1 className="font-serif text-4xl sm:text-5xl font-semibold text-[#1C1917] dark:text-[#EDF2F8] leading-[1.12] tracking-tight">
          Every article on Huemour is free forever.
        </h1>
        <p className="mt-4 text-base sm:text-lg text-[#5B564F] dark:text-[#A4B4CB] leading-relaxed">
          We never lock reporting behind paywalls. If you’d like to help fund thoughtful, independent writing—and unlock a few extra reading tools—supporting starts at $1.99 a month and will never exceed $2.99.
        </p>
      </div>

      {statusNotice && (
        <div className="p-4 rounded-md bg-[#2F5A45]/10 dark:bg-[#8CB5F0]/15 border border-[#2F5A45]/30 dark:border-[#8CB5F0]/40 text-[#1F3F30] dark:text-[#DCE8F8] text-sm font-medium flex items-center gap-2">
          <Check className="w-4 h-4 text-[#2F5A45] dark:text-[#8CB5F0] shrink-0" />
          <span>{statusNotice}</span>
        </div>
      )}

      {/* Honest preview mode notice */}
      <div className="p-4 rounded-md bg-[#F3EFE7] dark:bg-[#121C2E] border border-[#E6E0D6] dark:border-[#22324A] text-xs sm:text-[13px] text-[#524E47] dark:text-[#B4C4D8] leading-relaxed">
        <strong className="text-[#1C1917] dark:text-[#EDF2F8]">Preview billing mode:</strong> No credit card is collected or charged here. Choosing a Supporter tier or sending a tip saves locally so you can try every supporter feature right away. Live payment processing can be connected when you launch publicly.
      </div>

      {/* Free vs Supporter Comparison */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6 items-stretch">
        {/* Free Reader */}
        <div className="p-8 rounded-lg bg-white dark:bg-[#121C2E] border border-[#E6E0D6] dark:border-[#22324A] flex flex-col justify-between">
          <div>
            <div className="text-sm font-medium text-[#635E56] dark:text-[#9CB0CA]">Reader</div>
            <div className="mt-2 font-serif text-4xl font-semibold text-[#1C1917] dark:text-[#EDF2F8] tabular-nums">
              $0 <span className="text-base font-sans font-normal text-[#635E56] dark:text-[#9CB0CA]">forever</span>
            </div>
            <p className="text-sm text-[#5B564F] dark:text-[#A4B4CB] mt-3 leading-relaxed">
              Full access to all published journalism with zero ads, zero paywalls, and zero distractions.
            </p>

            <ul className="mt-6 space-y-3 text-sm text-[#3C3833] dark:text-[#CFD9E8]">
              {[
                "Every long-form essay, free forever",
                "Auto-read scrolling, Breathe & reading themes",
                "Unlimited saved bookmarks & citations",
                "Read all Q&A replies & upvote open questions",
                "Starter highlights & notes (up to 5 saved)",
              ].map((perk) => (
                <li key={perk} className="flex items-start gap-2.5">
                  <Check className="w-4 h-4 text-[#2F5A45] dark:text-[#8CB5F0] shrink-0 mt-0.5" />
                  <span>{perk}</span>
                </li>
              ))}
            </ul>
          </div>

          <div className="mt-8 pt-5 border-t border-[#EEE8DE] dark:border-[#22324A] text-xs text-[#635E56] dark:text-[#9CB0CA]">
            {isSupporter ? "Included with your Supporter membership" : "Your current plan"}
          </div>
        </div>

        {/* Supporter Tier (capped at $2.99) */}
        <div className="p-8 rounded-lg bg-[#F5F8F6] dark:bg-[#14233A] border border-[#2F5A45]/40 dark:border-[#8CB5F0]/45 flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between">
              <span className="text-sm font-medium text-[#2F5A45] dark:text-[#8CB5F0]">Supporter</span>
              <span className="text-xs text-[#635E56] dark:text-[#9CB0CA]">Max $2.99/mo</span>
            </div>

            <div className="mt-2 flex items-baseline gap-2">
              <span className="font-serif text-4xl font-semibold text-[#1C1917] dark:text-[#EDF2F8] tabular-nums">
                ${selectedMonthly.toFixed(2)}
              </span>
              <span className="text-sm text-[#635E56] dark:text-[#9CB0CA]">/ month</span>
            </div>

            {/* Amount Selector */}
            <div className="mt-4 flex items-center gap-2">
              {([1.99, 2.99] as const).map((amt) => (
                <button
                  key={amt}
                  type="button"
                  onClick={() => setSelectedMonthly(amt)}
                  className={`px-3.5 py-1.5 rounded-full text-xs font-medium border transition-colors tabular-nums ${
                    selectedMonthly === amt
                      ? "bg-[#2F5A45] text-white border-[#2F5A45] dark:bg-[#8CB5F0] dark:text-[#0C1422] dark:border-[#8CB5F0]"
                      : "bg-white border-[#DFD8CC] text-[#524E47] hover:border-[#2F5A45] dark:bg-[#0E1828] dark:border-[#2A3E5D] dark:text-[#C0CEE2] dark:hover:border-[#8CB5F0]"
                  }`}
                >
                  ${amt.toFixed(2)} / mo
                </button>
              ))}
            </div>

            <ul className="mt-6 space-y-3 text-sm text-[#1C1917] dark:text-[#EDF2F8]">
              {[
                "Everything included for free Readers",
                "Unlimited inline highlights & private margin notes",
                "One-click Markdown & text Notebook export",
                "Submit direct questions in Reader Q&A",
                "Quiet Supporter tag beside your reflections",
              ].map((perk) => (
                <li key={perk} className="flex items-start gap-2.5">
                  <Check className="w-4 h-4 text-[#2F5A45] dark:text-[#8CB5F0] shrink-0 mt-0.5" />
                  <span>{perk}</span>
                </li>
              ))}
            </ul>
          </div>

          <div className="mt-8 pt-5 border-t border-[#D8E2DC] dark:border-[#253B5B]">
            {isStaff ? (
              <p className="text-xs text-[#2F5A45] dark:text-[#8CB5F0] font-medium">
                You have full Supporter access as an editor/author.
              </p>
            ) : isSupporter ? (
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div className="text-xs text-[#2F5A45] dark:text-[#8CB5F0] font-medium">
                  Active supporter (${(currentUser?.supporterAmount || 2.99).toFixed(2)}/mo)
                  {currentUser?.supporterSince ? ` · since ${currentUser.supporterSince}` : ""}
                </div>
                <button
                  onClick={() => {
                    onCancelSupporter();
                    notify("Your supporter tier has been switched back to free Reader.");
                  }}
                  className="text-xs text-[#635E56] dark:text-[#9CB0CA] hover:text-[#9A3412] dark:hover:text-[#F29C8E] underline underline-offset-2"
                >
                  Switch to free
                </button>
              </div>
            ) : (
              <button
                onClick={handleJoinSupporter}
                className="w-full py-2.5 px-5 rounded-full bg-[#2F5A45] hover:bg-[#254937] text-[#FAF8F4] dark:bg-[#8CB5F0] dark:hover:bg-[#A6C7F5] dark:text-[#0C1422] text-sm font-medium transition-colors"
              >
                {currentUser ? `Become a Supporter — $${selectedMonthly.toFixed(2)}/mo` : "Sign in to support"}
              </button>
            )}
          </div>
        </div>
      </div>

      {/* One-Time Tip */}
      <div className="p-8 rounded-lg bg-white dark:bg-[#121C2E] border border-[#E6E0D6] dark:border-[#22324A]">
        <div className="flex items-center gap-2 mb-2">
          <Heart className="w-4 h-4 text-[#2F5A45] dark:text-[#8CB5F0]" />
          <h2 className="font-serif text-2xl font-semibold text-[#1C1917] dark:text-[#EDF2F8]">Leave a one-time tip</h2>
        </div>
        <p className="text-sm text-[#5B564F] dark:text-[#A4B4CB] max-w-xl leading-relaxed">
          Prefer not to subscribe monthly? A small one-time contribution helps keep research, writing, and hosting independent.
        </p>

        <form onSubmit={handleTipSubmit} className="mt-6 space-y-4 max-w-lg">
          <div className="flex flex-wrap items-center gap-2">
            {[2, 5, 10].map((amt) => (
              <button
                key={amt}
                type="button"
                onClick={() => {
                  setTipPreset(amt);
                  setCustomTip("");
                }}
                className={`px-4 py-2 rounded-full text-sm font-medium border tabular-nums transition-colors ${
                  !customTip && tipPreset === amt
                    ? "bg-[#2F5A45] text-white border-[#2F5A45] dark:bg-[#8CB5F0] dark:text-[#0C1422] dark:border-[#8CB5F0]"
                    : "bg-[#FAF8F4] border-[#DFD8CC] text-[#1C1917] hover:border-[#2F5A45] dark:bg-[#0C1422] dark:border-[#24344E] dark:text-[#EDF2F8] dark:hover:border-[#8CB5F0]"
                }`}
              >
                ${amt}
              </button>
            ))}
            <input
              type="number"
              min="1"
              max="250"
              step="0.5"
              value={customTip}
              onChange={(e) => setCustomTip(e.target.value)}
              placeholder="Other $"
              className="w-28 px-3.5 py-2 rounded-full bg-[#FAF8F4] dark:bg-[#0C1422] border border-[#DFD8CC] dark:border-[#24344E] text-sm text-[#1C1917] dark:text-[#EDF2F8] placeholder-[#8E877D] dark:placeholder-[#7A8EA9] focus:outline-none focus:border-[#2F5A45] dark:focus:border-[#8CB5F0] tabular-nums"
            />
          </div>

          <input
            type="text"
            value={tipMessage}
            onChange={(e) => setTipMessage(e.target.value)}
            placeholder="Optional note of encouragement for the journalist"
            className="w-full px-4 py-2.5 rounded-md bg-[#FAF8F4] dark:bg-[#0C1422] border border-[#DFD8CC] dark:border-[#24344E] text-sm text-[#1C1917] dark:text-[#EDF2F8] placeholder-[#8E877D] dark:placeholder-[#7A8EA9] focus:outline-none focus:border-[#2F5A45] dark:focus:border-[#8CB5F0]"
          />

          <button
            type="submit"
            className="px-6 py-2.5 rounded-full bg-[#2F5A45] hover:bg-[#254937] text-[#FAF8F4] dark:bg-[#8CB5F0] dark:hover:bg-[#A6C7F5] dark:text-[#0C1422] text-sm font-medium transition-colors"
          >
            Send ${Number.isFinite(activeAmount) && activeAmount >= 1 ? activeAmount.toFixed(2) : "0.00"} tip
          </button>
        </form>
      </div>

      {/* Transparency */}
      <div className="pt-8 border-t border-[#E6E0D6] dark:border-[#22324A] grid grid-cols-1 md:grid-cols-3 gap-8 text-sm">
        <div>
          <h3 className="font-serif text-xl font-semibold text-[#1C1917] dark:text-[#EDF2F8] mb-2">
            No ads, no sponsors
          </h3>
          <p className="text-[#5B564F] dark:text-[#A4B4CB] leading-relaxed">
            Every essay is written for the reader alone—never bent around advertisers or outrage algorithms.
          </p>
        </div>
        <div>
          <h3 className="font-serif text-xl font-semibold text-[#1C1917] dark:text-[#EDF2F8] mb-2">
            Capped at $2.99/mo
          </h3>
          <p className="text-[#5B564F] dark:text-[#A4B4CB] leading-relaxed">
            Thoughtful journalism shouldn’t feel like a luxury. Keeping support gentle lets more people join in.
          </p>
        </div>
        <div>
          <h3 className="font-serif text-xl font-semibold text-[#1C1917] dark:text-[#EDF2F8] mb-2">
            Where it goes
          </h3>
          <p className="text-[#5B564F] dark:text-[#A4B4CB] leading-relaxed">
            Directly toward research time, reading tools, independent hosting, and keeping the entire archive open forever.
          </p>
        </div>
      </div>
    </div>
  );
}
