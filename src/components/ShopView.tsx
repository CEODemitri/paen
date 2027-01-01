import { ArrowLeft, BookOpen, Download, ShoppingBag, Calendar } from "lucide-react";

interface ShopViewProps {
  onBack: () => void;
}

const COLLECTIONS = [
  {
    icon: BookOpen,
    title: "Print Editions",
    description:
      "Clothbound annual volumes and illustrated essay collections printed on warm, sustainably sourced paper.",
  },
  {
    icon: Download,
    title: "Digital Editions",
    description:
      "Clean, distraction-free digital books and audio readings formatted for peaceful reading on any device.",
  },
  {
    icon: ShoppingBag,
    title: "Everyday Goods",
    description:
      "Thoughtfully made field notebooks, brass bookmarks, and simple tools built to last for years.",
  },
  {
    icon: Calendar,
    title: "Gatherings",
    description:
      "Small, welcoming conversations, guided walks, and seasonal readings hosted with our community.",
  },
];

export default function ShopView({ onBack }: ShopViewProps) {
  return (
    <div className="w-full min-h-screen bg-[#FAF8F4] text-[#1C1917] pb-20">
      <div className="border-b border-[#E6E0D6] bg-[#FAF8F4]/95 sticky top-0 z-30">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between">
          <button
            id="shop-back-to-journal-btn"
            onClick={onBack}
            className="inline-flex items-center gap-1.5 text-sm font-medium text-[#635E56] hover:text-[#2F5A45] transition-colors"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Back to Journal</span>
          </button>
          <span className="font-serif text-xl font-semibold text-[#1C1917]">Huemour</span>
          <span className="w-24" />
        </div>
      </div>

      <div className="max-w-5xl mx-auto px-4 sm:px-6 pt-14 sm:pt-20">
        <div className="max-w-2xl mb-14">
          <p className="text-[12.5px] font-medium text-[#2F5A45] mb-3">
            Huemour Shop
          </p>
          <h1 className="font-serif text-4xl sm:text-5xl font-semibold leading-[1.12] tracking-tight">
            Books, quiet tools, and community gatherings.
          </h1>
          <p className="mt-4 text-base text-[#5B564F] leading-relaxed">
            Our first print collection and seasonal gatherings are currently in preparation. Every edition supports independent, reader-first journalism.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {COLLECTIONS.map((item) => {
            const Icon = item.icon;
            return (
              <div
                key={item.title}
                className="p-8 rounded-lg bg-white border border-[#E6E0D6] flex flex-col justify-between min-h-[210px]"
              >
                <div>
                  <Icon className="w-5 h-5 text-[#2F5A45] mb-5" />
                  <h2 className="font-serif text-2xl font-semibold text-[#1C1917]">
                    {item.title}
                  </h2>
                  <p className="text-[14.5px] text-[#5B564F] leading-relaxed mt-2">
                    {item.description}
                  </p>
                </div>
                <div className="mt-6 pt-4 border-t border-[#EEE8DE] text-xs font-medium text-[#2F5A45]">
                  Coming soon
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
