import React, { useState } from "react";

interface FooterProps {
  onNavigate?: (target: "all" | "videos" | "saved" | "shop") => void;
}

export default function Footer({ onNavigate }: FooterProps) {
  const [email, setEmail] = useState("");
  const [subscribed, setSubscribed] = useState(false);

  const handleSubscribe = (e: React.FormEvent) => {
    e.preventDefault();
    if (!email.trim()) return;
    setSubscribed(true);
    setEmail("");
    setTimeout(() => setSubscribed(false), 5000);
  };

  const handleLink = (target: "all" | "videos" | "saved" | "shop") => {
    if (onNavigate) {
      onNavigate(target);
    } else if (target === "shop") {
      window.dispatchEvent(new CustomEvent("paen_navigate", { detail: "shop" }));
    }
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  return (
    <footer
      id="editorial-footer"
      className="bg-[#F2EDE3] text-[#524E47] border-t border-[#E6E0D6] py-16 mt-12"
    >
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 grid grid-cols-1 md:grid-cols-12 gap-10 md:gap-12">
        {/* Brand */}
        <div className="md:col-span-4 space-y-3">
          <button
            onClick={() => handleLink("all")}
            className="font-serif text-2xl font-semibold text-[#1C1917] tracking-tight"
          >
            Huemour
          </button>
          <p className="text-sm text-[#635E56] leading-relaxed max-w-xs">
            Independent journalism sharing wisdom, clear thinking, and grounded knowledge for a calmer, wiser life.
          </p>
        </div>

        {/* Quiet Newsletter */}
        <div className="md:col-span-5 space-y-3">
          <h4 className="font-serif text-xl font-semibold text-[#1C1917]">
            A quiet weekly letter
          </h4>
          <p className="text-sm text-[#635E56] leading-relaxed">
            One thoughtful essay and a few timeless ideas delivered gently each week. No noise, no clutter.
          </p>
          <form onSubmit={handleSubscribe} className="flex items-center gap-2 pt-1 max-w-sm">
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="Your email address"
              className="flex-1 px-3.5 py-2 rounded-md bg-white border border-[#DCD4C6] text-sm text-[#1C1917] placeholder-[#8E877D] focus:outline-none focus:border-[#2F5A45]"
            />
            <button
              type="submit"
              className="px-4 py-2 rounded-md bg-[#2F5A45] hover:bg-[#254937] text-[#FAF8F4] text-sm font-medium transition-colors shrink-0"
            >
              {subscribed ? "Subscribed" : "Subscribe"}
            </button>
          </form>
          {subscribed && (
            <p className="text-xs text-[#2F5A45]">
              Thank you — you’re on the list for our next letter.
            </p>
          )}
        </div>

        {/* Simple Links */}
        <div className="md:col-span-3 flex flex-col gap-2.5 text-sm">
          <span className="font-medium text-[#1C1917] mb-1">Explore</span>
          <button
            onClick={() => handleLink("all")}
            className="text-left text-[#635E56] hover:text-[#2F5A45] transition-colors w-fit"
          >
            Journal
          </button>
          <button
            onClick={() => handleLink("videos")}
            className="text-left text-[#635E56] hover:text-[#2F5A45] transition-colors w-fit"
          >
            Short Films
          </button>
          <button
            onClick={() => handleLink("saved")}
            className="text-left text-[#635E56] hover:text-[#2F5A45] transition-colors w-fit"
          >
            Saved Essays
          </button>
          <button
            onClick={() => handleLink("shop")}
            className="text-left text-[#635E56] hover:text-[#2F5A45] transition-colors w-fit"
          >
            Books & Gatherings
          </button>
        </div>
      </div>

      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 mt-12 pt-6 border-t border-[#E0D9CC] flex flex-col sm:flex-row justify-between items-center gap-3 text-xs text-[#787166]">
        <span>© {new Date().getFullYear()} Huemour. All rights reserved.</span>
        <span>Written with care for curious minds.</span>
      </div>
    </footer>
  );
}

export { Footer };
