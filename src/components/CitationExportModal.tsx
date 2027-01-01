import { useState } from "react";
import { Article } from "../types";
import { X, Check, Copy, Download, Quote } from "lucide-react";

interface CitationExportModalProps {
  article: Article;
  isOpen: boolean;
  onClose: () => void;
}

type CitationStyle = "APA" | "Chicago" | "MLA" | "BibTeX" | "JSON";

export default function CitationExportModal({ article, isOpen, onClose }: CitationExportModalProps) {
  const [activeStyle, setActiveStyle] = useState<CitationStyle>("APA");
  const [copied, setCopied] = useState(false);

  if (!isOpen) return null;

  const currentYear = new Date().getFullYear();
  const pubDate = article.date || String(currentYear);

  const getCitationContent = (style: CitationStyle): string => {
    switch (style) {
      case "APA":
        return `${article.author}. (${pubDate}). ${article.title}: ${article.subtitle}. Huemour. https://huemour.press/essays/${article.id}`;
      case "Chicago":
        return `${article.author}. "${article.title}: ${article.subtitle}." Huemour, ${pubDate}. https://huemour.press/essays/${article.id}.`;
      case "MLA":
        return `${article.author}. "${article.title}: ${article.subtitle}." Huemour, ${pubDate}, huemour.press/essays/${article.id}.`;
      case "BibTeX":
        return `@article{huemour_${article.id.replace(/[^a-zA-Z0-9]/g, "_")},\n  author  = {${article.author}},\n  title   = {${article.title}},\n  journal = {Huemour},\n  year    = {${currentYear}},\n  url     = {https://huemour.press/essays/${article.id}}\n}`;
      case "JSON":
        return JSON.stringify(
          {
            schema: "https://schema.org/Article",
            headline: article.title,
            alternativeHeadline: article.subtitle,
            author: { "@type": "Person", name: article.author },
            datePublished: article.date,
            publisher: { "@type": "Organization", name: "Huemour" },
            sources: article.sources,
          },
          null,
          2
        );
      default:
        return "";
    }
  };

  const citationText = getCitationContent(activeStyle);

  const handleCopy = () => {
    if (navigator.clipboard) {
      navigator.clipboard.writeText(citationText).catch(() => {});
    }
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleDownload = () => {
    const ext = activeStyle === "JSON" ? "json" : activeStyle === "BibTeX" ? "bib" : "txt";
    const blob = new Blob([citationText], { type: "text/plain;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = `citation-${article.id}.${ext}`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  return (
    <div
      id="citation-export-modal"
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm"
    >
      <div className="bg-[#FAF8F4] text-[#1C1917] border border-[#E6E0D6] rounded-lg max-w-xl w-full p-6 shadow-xl font-sans">
        <div className="flex items-center justify-between border-b border-[#E6E0D6] pb-3 mb-5">
          <div className="flex items-center gap-2 font-serif text-xl font-semibold">
            <Quote className="w-4 h-4 text-[#2F5A45]" />
            <span>Cite this essay</span>
          </div>
          <button
            onClick={onClose}
            className="p-1 text-[#635E56] hover:text-[#1C1917] transition-colors"
            aria-label="Close"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="flex flex-wrap gap-1.5 mb-4">
          {(["APA", "Chicago", "MLA", "BibTeX", "JSON"] as const).map((style) => (
            <button
              key={style}
              onClick={() => {
                setActiveStyle(style);
                setCopied(false);
              }}
              className={`px-3 py-1 rounded text-xs font-medium border transition-colors ${
                activeStyle === style
                  ? "bg-[#2F5A45] text-white border-[#2F5A45]"
                  : "border-[#DFD8CC] text-[#635E56] hover:border-[#2F5A45]"
              }`}
            >
              {style}
            </button>
          ))}
        </div>

        <div className="bg-white border border-[#E6E0D6] rounded p-4 mb-5 font-mono text-xs text-[#3C3833] whitespace-pre-wrap leading-relaxed max-h-48 overflow-y-auto">
          {citationText}
        </div>

        <div className="flex items-center justify-end gap-2">
          <button
            onClick={handleCopy}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-md border border-[#DFD8CC] bg-white hover:border-[#2F5A45] text-xs font-medium text-[#1C1917] transition-colors"
          >
            {copied ? (
              <>
                <Check className="w-3.5 h-3.5 text-[#2F5A45]" /> Copied
              </>
            ) : (
              <>
                <Copy className="w-3.5 h-3.5" /> Copy
              </>
            )}
          </button>
          <button
            onClick={handleDownload}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-md bg-[#2F5A45] hover:bg-[#254937] text-white text-xs font-medium transition-colors"
          >
            <Download className="w-3.5 h-3.5" /> Download
          </button>
        </div>
      </div>
    </div>
  );
}
