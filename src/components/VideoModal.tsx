import { useEffect, useState } from 'react';
import {
  Check,
  ChevronLeft,
  ChevronRight,
  ExternalLink,
  Share2,
  X,
} from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';

export interface ActiveVideo {
  youtubeId: string;
  title: string;
  subtitle?: string;
  externalUrl: string;
  playlist?: ActiveVideo[];
}

interface VideoModalProps {
  video: ActiveVideo | null;
  onClose: () => void;
  onSelectVideo?: (video: ActiveVideo) => void;
}

export function VideoModal({ video, onClose, onSelectVideo }: VideoModalProps) {
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    setCopied(false);
    if (!video) return;
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        onClose();
      } else if (
        event.key === 'ArrowRight' &&
        video.playlist &&
        video.playlist.length > 1 &&
        onSelectVideo
      ) {
        const idx = video.playlist.findIndex((v) => v.youtubeId === video.youtubeId);
        const next = video.playlist[(idx + 1) % video.playlist.length];
        onSelectVideo({ ...next, playlist: video.playlist });
      } else if (
        event.key === 'ArrowLeft' &&
        video.playlist &&
        video.playlist.length > 1 &&
        onSelectVideo
      ) {
        const idx = video.playlist.findIndex((v) => v.youtubeId === video.youtubeId);
        const prev =
          video.playlist[(idx - 1 + video.playlist.length) % video.playlist.length];
        onSelectVideo({ ...prev, playlist: video.playlist });
      }
    };
    document.addEventListener('keydown', handleKeyDown);
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      document.removeEventListener('keydown', handleKeyDown);
      document.body.style.overflow = previousOverflow;
    };
  }, [video, onClose, onSelectVideo]);

  const playlist = video?.playlist ?? [];
  const currentIndex = video
    ? playlist.findIndex((item) => item.youtubeId === video.youtubeId)
    : -1;
  const hasPlaylist = playlist.length > 1 && currentIndex >= 0 && Boolean(onSelectVideo);

  const handleStep = (delta: number) => {
    if (!hasPlaylist || !onSelectVideo) return;
    const nextIdx = (currentIndex + delta + playlist.length) % playlist.length;
    onSelectVideo({ ...playlist[nextIdx], playlist });
  };

  const handleCopyLink = async () => {
    if (!video) return;
    try {
      await navigator.clipboard.writeText(video.externalUrl);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      setCopied(false);
    }
  };

  return (
    <AnimatePresence>
      {video && (
        <motion.div
          role="dialog"
          aria-modal="true"
          aria-labelledby="video-modal-title"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.22 }}
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#06112B]/80 p-4 backdrop-blur-md sm:p-6"
          onClick={onClose}
        >
          <motion.div
            initial={{ opacity: 0, scale: 0.95, y: 16 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.96, y: 12 }}
            transition={{ duration: 0.28, ease: [0.16, 1, 0.3, 1] }}
            className="w-full max-w-4xl overflow-hidden rounded-3xl border border-slate-200 bg-white shadow-2xl dark:border-[#F4B41A]/30 dark:bg-[#10285A]"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between gap-4 border-b border-slate-200/80 bg-[#F8FAFC] px-5 py-4 dark:border-[#F4B41A]/20 dark:bg-[#081636]">
              <div className="min-w-0">
                {video.subtitle && (
                  <p className="text-xs font-semibold tracking-wider text-[#1B5CE6] uppercase dark:text-[#F4B41A]">
                    {video.subtitle}
                  </p>
                )}
                <h3
                  id="video-modal-title"
                  className="truncate font-display text-lg font-bold text-[#0B1E47] sm:text-xl dark:text-white"
                >
                  {video.title}
                </h3>
              </div>
              <div className="flex shrink-0 items-center gap-2">
                <button
                  type="button"
                  onClick={handleCopyLink}
                  className="inline-flex items-center gap-1.5 rounded-full border border-slate-200 bg-white px-3.5 py-1.5 text-xs font-semibold text-[#0B1E47] transition-colors hover:border-[#F4B41A] hover:text-[#1B5CE6] whitespace-nowrap dark:border-[#F4B41A]/30 dark:bg-[#0B1E47] dark:text-slate-200 dark:hover:text-[#F4B41A]"
                >
                  {copied ? (
                    <>
                      <Check className="h-3.5 w-3.5 text-[#1B5CE6] dark:text-[#F4B41A]" aria-hidden="true" />
                      <span>Copied</span>
                    </>
                  ) : (
                    <>
                      <Share2 className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>Share</span>
                    </>
                  )}
                </button>
                <a
                  href={video.externalUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="hidden items-center gap-1.5 rounded-full border border-slate-200 bg-white px-3.5 py-1.5 text-xs font-semibold text-[#0B1E47] transition-colors hover:border-[#F4B41A] hover:text-[#1B5CE6] whitespace-nowrap sm:inline-flex dark:border-[#F4B41A]/30 dark:bg-[#0B1E47] dark:text-slate-200 dark:hover:text-[#F4B41A]"
                >
                  <span>YouTube</span>
                  <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
                </a>
                <button
                  type="button"
                  onClick={onClose}
                  aria-label="Close video player"
                  className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-slate-200 bg-white text-[#0B1E47] transition-colors hover:border-[#F4B41A] hover:text-[#1B5CE6] dark:border-[#F4B41A]/30 dark:bg-[#0B1E47] dark:text-slate-200 dark:hover:text-[#F4B41A]"
                >
                  <X className="h-4 w-4" aria-hidden="true" />
                </button>
              </div>
            </div>

            <div className="relative aspect-video w-full bg-[#06112B]">
              <iframe
                key={video.youtubeId}
                src={`https://www.youtube-nocookie.com/embed/${video.youtubeId}?autoplay=1&rel=0`}
                title={video.title}
                allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                allowFullScreen
                className="h-full w-full border-0"
              />
            </div>

            {hasPlaylist && (
              <div className="flex flex-wrap items-center justify-between gap-3 border-t border-slate-200/80 bg-[#F8FAFC] px-5 py-3 dark:border-[#F4B41A]/20 dark:bg-[#081636]">
                <span className="text-xs font-medium text-slate-600 tabular-nums dark:text-slate-300">
                  Track {currentIndex + 1} of {playlist.length} · Use arrow keys to switch
                </span>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => handleStep(-1)}
                    className="inline-flex items-center gap-1 rounded-full border border-slate-200 bg-white px-3.5 py-1.5 text-xs font-semibold text-[#0B1E47] transition-colors hover:border-[#F4B41A] hover:text-[#1B5CE6] dark:border-[#F4B41A]/30 dark:bg-[#0B1E47] dark:text-slate-200 dark:hover:text-[#F4B41A]"
                  >
                    <ChevronLeft className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>Previous</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => handleStep(1)}
                    className="inline-flex items-center gap-1 rounded-full bg-[#F4B41A] px-3.5 py-1.5 text-xs font-bold text-[#0B1E47] transition-colors hover:bg-[#E0A10C]"
                  >
                    <span>Next</span>
                    <ChevronRight className="h-3.5 w-3.5" aria-hidden="true" />
                  </button>
                </div>
              </div>
            )}
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
