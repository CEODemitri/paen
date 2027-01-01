import { useState } from "react";
import { Category, Video } from "../types";
import { Play, Film } from "lucide-react";

const CATEGORY_LABELS: Record<Category, string> = {
  science: "Science",
  tech: "Technology",
  politics: "Society",
  culture: "Culture",
  finance: "Economics",
};

interface VideoBroadcastProps {
  videos: Video[];
}

export default function VideoBroadcast({ videos }: VideoBroadcastProps) {
  const [selectedVideo, setSelectedVideo] = useState<Video | null>(
    videos.length > 0 ? videos[0] : null
  );

  if (videos.length === 0) {
    return (
      <div className="max-w-4xl mx-auto px-4 py-20 text-center">
        <Film className="w-10 h-10 text-[#8A8378] mx-auto mb-3" />
        <h2 className="font-serif text-2xl font-semibold text-[#1C1917]">No short films yet</h2>
        <p className="text-sm text-[#635E56] mt-1">Check back soon for new visual essays.</p>
      </div>
    );
  }

  const currentVid = selectedVideo || videos[0];

  return (
    <div id="documentary-theater-portal" className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
      <div className="mb-10 pb-5 border-b border-[#E6E0D6]">
        <h1 className="font-serif text-3xl sm:text-4xl font-semibold text-[#1C1917]">
          Short Films
        </h1>
        <p className="text-sm sm:text-base text-[#635E56] mt-1.5">
          Quiet visual essays exploring science, human ingenuity, and mindful living.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        <div className="lg:col-span-8 space-y-5">
          <div className="aspect-video bg-[#1C1917] rounded-lg overflow-hidden">
            <video
              key={currentVid.id}
              src={currentVid.videoUrl}
              poster={currentVid.thumbnailUrl}
              controls
              className="w-full h-full object-cover"
            />
          </div>

          <div className="space-y-2.5">
            <div className="text-[12.5px] text-[#635E56] flex flex-wrap items-center gap-x-2">
              <span className="font-medium text-[#2F5A45]">
                {CATEGORY_LABELS[currentVid.category] || currentVid.category}
              </span>
              <span aria-hidden="true">·</span>
              <span>{currentVid.duration}</span>
              <span aria-hidden="true">·</span>
              <span>{currentVid.date}</span>
              <span aria-hidden="true">·</span>
              <span>{currentVid.author}</span>
            </div>

            <h2 className="font-serif text-2xl sm:text-3xl font-semibold text-[#1C1917] leading-snug">
              {currentVid.title}
            </h2>
            <p className="text-[15px] text-[#524E47] leading-relaxed">
              {currentVid.description}
            </p>
          </div>
        </div>

        <div className="lg:col-span-4 space-y-3">
          <h3 className="text-sm font-medium text-[#1C1917] pb-2 border-b border-[#E6E0D6]">
            Up next ({videos.length})
          </h3>

          <div className="space-y-2">
            {videos.map((vid) => {
              const isPlaying = vid.id === currentVid.id;
              return (
                <button
                  key={vid.id}
                  id={`video-item-${vid.id}`}
                  onClick={() => setSelectedVideo(vid)}
                  className={`w-full text-left p-3 rounded-lg border transition-colors flex gap-3 items-start ${
                    isPlaying
                      ? "bg-white border-[#2F5A45]/50 shadow-sm"
                      : "bg-transparent border-transparent hover:bg-[#F3EFE7]"
                  }`}
                >
                  <div className="w-24 aspect-video rounded overflow-hidden bg-[#EAE4D9] shrink-0 relative">
                    <img
                      src={vid.thumbnailUrl}
                      alt={vid.title}
                      referrerPolicy="no-referrer"
                      className="w-full h-full object-cover"
                    />
                    {isPlaying && (
                      <div className="absolute inset-0 bg-black/30 flex items-center justify-center">
                        <Play className="w-4 h-4 text-white fill-white" />
                      </div>
                    )}
                  </div>
                  <div className="min-w-0 flex-1">
                    <div className="text-[11.5px] text-[#2F5A45] font-medium">
                      {CATEGORY_LABELS[vid.category] || vid.category}
                      <span className="text-[#8A8378] font-normal ml-1.5">· {vid.duration}</span>
                    </div>
                    <h4 className="font-serif font-semibold text-base text-[#1C1917] leading-snug line-clamp-2 mt-0.5">
                      {vid.title}
                    </h4>
                  </div>
                </button>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
}
