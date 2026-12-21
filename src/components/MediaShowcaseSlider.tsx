import React, { useEffect, useMemo, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import {
  ArrowRight,
  ChevronLeft,
  ChevronRight,
  Film,
  Image as ImageIcon,
  Pause,
  Play,
  Volume2,
  VolumeX,
} from 'lucide-react';
import sliderAudioImg from '../assets/images/slider_audio_studio_1797288834014.jpg';
import sliderOpticsImg from '../assets/images/slider_creator_optics_1797288834639.jpg';
import sliderLaptopImg from '../assets/images/slider_laptop_workstation_1797288834697.jpg';
import sliderBundleImg from '../assets/images/ad_banner_flagship_bundle_1797288835237.jpg';
import { Product } from '../types/store';

interface MediaShowcaseSliderProps {
  products: Product[];
  onSelectProduct: (product: Product) => void;
  onOpenCompare: () => void;
}

interface MediaSlide {
  id: string;
  mediaType: 'video' | 'image';
  categoryLabel: string;
  title: string;
  caption: string;
  durationSec?: number;
  imageSrc: string;
  imageAlt: string;
  productId?: string;
  ctaLabel: string;
  reelStyle?: 'acoustic' | 'silicon';
}

const MEDIA_SLIDES: MediaSlide[] = [
  {
    id: 'video-acoustic-lab',
    mediaType: 'video',
    categoryLabel: 'Video Reel · Audio Lab',
    title: 'Adaptive Hybrid ANC & Spatial Acoustics',
    caption:
      '40mm custom neodymium drivers paired with dual-beamforming microphones delivering 48dB active noise isolation.',
    durationSec: 15,
    imageSrc: sliderAudioImg,
    imageAlt: 'Matte black wireless noise-cancelling headphones and earbuds on travertine stone',
    productId: 'airpods-pro-usb-c',
    ctaLabel: 'Shop Flagship Audio',
    reelStyle: 'acoustic',
  },
  {
    id: 'photo-creator-optics',
    mediaType: 'image',
    categoryLabel: 'Studio Photo · Optics',
    title: 'Nikon Z6 III Full-Frame Hybrid Precision',
    caption:
      '24.5MP partially stacked CMOS sensor capturing 6K internal RAW video with 8-stop in-body stabilization.',
    imageSrc: sliderOpticsImg,
    imageAlt: 'Mirrorless full-frame camera on minimalist wooden studio desk',
    productId: 'nikon-z6-iii',
    ctaLabel: 'Explore Camera',
  },
  {
    id: 'video-silicon-demo',
    mediaType: 'video',
    categoryLabel: 'Video Reel · Hardware Tour',
    title: '3nm Fanless Silicon & All-Day Battery',
    caption:
      'Sustained workstation throughput in an 11.5mm anodized unibody engineered for silent studio workflows.',
    durationSec: 18,
    imageSrc: sliderLaptopImg,
    imageAlt: 'Ultra-thin anodized space-gray laptop beside a titanium smartwatch',
    productId: 'macbook-air-m4',
    ctaLabel: 'View Workstation',
    reelStyle: 'silicon',
  },
  {
    id: 'photo-ecosystem-bundle',
    mediaType: 'image',
    categoryLabel: 'Studio Photo · Ecosystem',
    title: 'Connected Desk & Everyday Carry',
    caption:
      'Compare acoustic profiles, OLED display brightness, and USB-C PD specs across every flagship device.',
    imageSrc: sliderBundleImg,
    imageAlt: 'Wireless headphones, flagship smartphone, and titanium smartwatch on olive slate plinth',
    ctaLabel: 'Compare Flagship Specs',
  },
];

function formatTimer(seconds: number): string {
  const s = Math.max(0, Math.floor(seconds));
  const mins = Math.floor(s / 60);
  const rem = s % 60;
  return `${String(mins).padStart(2, '0')}:${String(rem).padStart(2, '0')}`;
}

export const MediaShowcaseSlider: React.FC<MediaShowcaseSliderProps> = ({
  products,
  onSelectProduct,
  onOpenCompare,
}) => {
  const [filterType, setFilterType] = useState<'all' | 'video' | 'image'>('all');
  const [activeIndex, setActiveIndex] = useState(0);
  const [isPlaying, setIsPlaying] = useState(true);
  const [isMuted, setIsMuted] = useState(true);
  const [progressSec, setProgressSec] = useState(0);
  const [failedImages, setFailedImages] = useState<Record<string, boolean>>({});
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  const visibleSlides = useMemo(() => {
    if (filterType === 'all') return MEDIA_SLIDES;
    return MEDIA_SLIDES.filter((s) => s.mediaType === filterType);
  }, [filterType]);

  useEffect(() => {
    setActiveIndex(0);
    setProgressSec(0);
  }, [filterType]);

  const currentSlide = visibleSlides[activeIndex] || visibleSlides[0];
  const duration = currentSlide.durationSec || 12;

  // Progress timer for video reels & optional photo auto-advance
  useEffect(() => {
    if (!isPlaying) return;
    const interval = window.setInterval(() => {
      setProgressSec((prev) => {
        const next = prev + 0.1;
        if (next >= duration) {
          setActiveIndex((idx) => (idx + 1) % visibleSlides.length);
          return 0;
        }
        return next;
      });
    }, 100);
    return () => window.clearInterval(interval);
  }, [isPlaying, duration, visibleSlides.length, currentSlide.id]);

  // Smooth interactive 60fps canvas overlay for Video Reel slides
  useEffect(() => {
    if (currentSlide.mediaType !== 'video') return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let rafId = 0;
    let phase = 0;

    const renderFrame = () => {
      const { width, height } = canvas;
      ctx.clearRect(0, 0, width, height);

      if (currentSlide.reelStyle === 'acoustic') {
        // Olive & soft lime acoustic waveform visualization
        const barCount = 34;
        const barWidth = 4;
        const gap = 8;
        const startX = width - barCount * (barWidth + gap) - 24;
        const baseY = height - 26;

        for (let i = 0; i < barCount; i++) {
          const amp = isPlaying
            ? Math.sin(phase * 2.2 + i * 0.45) * 0.5 + 0.5
            : 0.25;
          const barHeight = 8 + amp * 28;
          ctx.fillStyle = i % 3 === 0 ? 'rgba(199, 240, 122, 0.92)' : 'rgba(255, 255, 255, 0.65)';
          ctx.beginPath();
          ctx.roundRect(startX + i * (barWidth + gap), baseY - barHeight, barWidth, barHeight, 2);
          ctx.fill();
        }
      } else {
        // Silicon thermal & efficiency sweep curve
        ctx.strokeStyle = 'rgba(199, 240, 122, 0.85)';
        ctx.lineWidth = 2.5;
        ctx.beginPath();
        const startX = width - 290;
        const baseY = height - 34;
        for (let x = 0; x <= 260; x += 6) {
          const wave = isPlaying
            ? Math.sin(phase * 1.6 + x * 0.045) * 10
            : Math.sin(x * 0.045) * 6;
          const y = baseY - 14 + wave;
          if (x === 0) ctx.moveTo(startX + x, y);
          else ctx.lineTo(startX + x, y);
        }
        ctx.stroke();
      }

      if (isPlaying) {
        phase += 0.05;
      }
      rafId = window.requestAnimationFrame(renderFrame);
    };

    rafId = window.requestAnimationFrame(renderFrame);
    return () => window.cancelAnimationFrame(rafId);
  }, [currentSlide.mediaType, currentSlide.reelStyle, isPlaying]);

  const handleSelectSlide = (idx: number) => {
    setActiveIndex(idx);
    setProgressSec(0);
  };

  const handleAction = () => {
    if (currentSlide.productId) {
      const found = products.find((p) => p.id === currentSlide.productId);
      if (found) {
        onSelectProduct(found);
        return;
      }
    }
    onOpenCompare();
  };

  const progressPct = Math.min(100, (progressSec / duration) * 100);
  const imageBroken = Boolean(failedImages[currentSlide.id]);

  return (
    <section
      id="media-showcase"
      className="max-w-[1280px] mx-auto px-4 sm:px-6 pt-2 pb-10"
      aria-label="Product Video and Image Slider"
    >
      {/* Header Row */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-5">
        <div>
          <h2 className="font-display text-xl sm:text-2xl font-bold text-[#18181B] dark:text-white tracking-tight">
            Studio Video & Gallery Reel
          </h2>
          <p className="text-xs text-[#64748B] dark:text-zinc-400 mt-0.5">
            Hands-on hardware motion demos and high-resolution studio photography
          </p>
        </div>

        {/* Interactive Filter Control */}
        <div className="flex items-center gap-1.5 p-1 bg-white dark:bg-[#181B20] border border-[#E6E9E0] dark:border-[#2A2F37] rounded-full self-start sm:self-auto">
          {[
            { id: 'all', label: 'All Media' },
            { id: 'video', label: 'Video Reels' },
            { id: 'image', label: 'Studio Photos' },
          ].map((tab) => {
            const active = filterType === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setFilterType(tab.id as typeof filterType)}
                style={
                  active
                    ? { backgroundColor: 'var(--gc-accent)', color: 'var(--gc-accent-fg)' }
                    : undefined
                }
                className={`px-3.5 py-1.5 rounded-full text-xs font-semibold whitespace-nowrap shrink-0 transition-colors ${
                  active
                    ? ''
                    : 'text-[#475569] dark:text-zinc-300 hover:text-[#18181B] dark:hover:text-white'
                }`}
              >
                {tab.label}
              </button>
            );
          })}
        </div>
      </div>

      {/* Main Slider Stage */}
      <div
        style={{ borderRadius: 'var(--gc-radius)' }}
        className="relative overflow-hidden bg-[#141712] border border-[#E2E6DA] dark:border-[#262B33] shadow-sm"
      >
        <div className="relative aspect-[16/9] max-h-[470px] w-full overflow-hidden">
          <AnimatePresence mode="wait">
            <motion.div
              key={currentSlide.id}
              initial={{ opacity: 0, scale: 1.02 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.36, ease: [0.16, 1, 0.3, 1] }}
              className="absolute inset-0"
            >
              {!imageBroken ? (
                <motion.img
                  src={currentSlide.imageSrc}
                  alt={currentSlide.imageAlt}
                  referrerPolicy="no-referrer"
                  onError={() =>
                    setFailedImages((prev) => ({ ...prev, [currentSlide.id]: true }))
                  }
                  animate={
                    currentSlide.mediaType === 'video' && isPlaying
                      ? { scale: [1, 1.055] }
                      : { scale: 1 }
                  }
                  transition={{
                    duration: currentSlide.mediaType === 'video' ? duration : 0.6,
                    ease: 'linear',
                  }}
                  className="w-full h-full object-cover"
                />
              ) : (
                <div className="w-full h-full bg-gradient-to-br from-[#233111] via-[#1B2214] to-[#111318] flex items-center justify-center">
                  <Film className="w-12 h-12 text-white/40" />
                </div>
              )}

              {/* Measured Dark Contrast Scrim */}
              <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/35 to-black/15" />

              {/* Live Canvas Motion Graphics for Video Reels */}
              {currentSlide.mediaType === 'video' && (
                <canvas
                  ref={canvasRef}
                  width={900}
                  height={240}
                  className="hidden sm:block absolute bottom-0 right-0 w-[60%] h-32 pointer-events-none"
                />
              )}
            </motion.div>
          </AnimatePresence>

          {/* Top Media Type & Timer Strip */}
          <div className="absolute top-4 left-4 right-4 z-10 flex items-center justify-between gap-3">
            <div className="inline-flex items-center gap-2 text-[11px] font-semibold text-white/95 bg-black/45 backdrop-blur-sm px-3 py-1.5 rounded-full border border-white/15">
              {currentSlide.mediaType === 'video' ? (
                <Film className="w-3.5 h-3.5 text-[#C7F07A]" />
              ) : (
                <ImageIcon className="w-3.5 h-3.5 text-[#C7F07A]" />
              )}
              <span>{currentSlide.categoryLabel}</span>
            </div>

            {currentSlide.mediaType === 'video' && (
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => setIsMuted((m) => !m)}
                  aria-label={isMuted ? 'Unmute reel audio' : 'Mute reel audio'}
                  className="w-8 h-8 rounded-full bg-black/45 hover:bg-black/65 text-white border border-white/15 flex items-center justify-center backdrop-blur-sm transition-colors"
                >
                  {isMuted ? <VolumeX className="w-3.5 h-3.5" /> : <Volume2 className="w-3.5 h-3.5" />}
                </button>
                <span className="text-[11px] font-mono tabular-nums text-white bg-black/45 backdrop-blur-sm px-2.5 py-1 rounded-full border border-white/15">
                  {formatTimer(progressSec)} / {formatTimer(duration)}
                </span>
              </div>
            )}
          </div>

          {/* Prev / Next Arrows */}
          {visibleSlides.length > 1 && (
            <>
              <button
                type="button"
                onClick={() =>
                  handleSelectSlide((activeIndex - 1 + visibleSlides.length) % visibleSlides.length)
                }
                aria-label="Previous media slide"
                className="absolute left-3 sm:left-4 top-1/2 -translate-y-1/2 z-10 w-9 h-9 rounded-full bg-black/45 hover:bg-black/70 text-white border border-white/15 flex items-center justify-center backdrop-blur-sm transition-colors"
              >
                <ChevronLeft className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={() => handleSelectSlide((activeIndex + 1) % visibleSlides.length)}
                aria-label="Next media slide"
                className="absolute right-3 sm:right-4 top-1/2 -translate-y-1/2 z-10 w-9 h-9 rounded-full bg-black/45 hover:bg-black/70 text-white border border-white/15 flex items-center justify-center backdrop-blur-sm transition-colors"
              >
                <ChevronRight className="w-4 h-4" />
              </button>
            </>
          )}

          {/* Bottom Content Overlay + Video Controls */}
          <div className="absolute bottom-0 left-0 right-0 z-10 p-5 sm:p-7 space-y-3">
            <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
              <div className="max-w-xl">
                <h3 className="font-display text-lg sm:text-2xl font-bold text-white tracking-tight text-balance">
                  {currentSlide.title}
                </h3>
                <p className="text-xs sm:text-sm text-zinc-200 mt-1 line-clamp-2 leading-relaxed">
                  {currentSlide.caption}
                </p>
              </div>

              <div className="flex items-center gap-2.5 shrink-0">
                <motion.button
                  type="button"
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                  onClick={() => setIsPlaying((p) => !p)}
                  aria-label={isPlaying ? 'Pause showcase' : 'Play showcase'}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2.5 rounded-full bg-white/15 hover:bg-white/25 text-white text-xs font-semibold backdrop-blur-sm border border-white/20 transition-colors"
                >
                  {isPlaying ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5" />}
                  <span>{isPlaying ? 'Pause' : 'Play'}</span>
                </motion.button>

                <motion.button
                  type="button"
                  whileHover={{ scale: 1.04 }}
                  whileTap={{ scale: 0.96 }}
                  onClick={handleAction}
                  style={{ backgroundColor: 'var(--gc-accent)', color: 'var(--gc-accent-fg)' }}
                  className="inline-flex items-center gap-2 px-4 py-2.5 rounded-full text-xs font-semibold shadow-sm hover:opacity-95 whitespace-nowrap"
                >
                  <span>{currentSlide.ctaLabel}</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </motion.button>
              </div>
            </div>

            {/* Interactive Timeline Scrubber */}
            <div
              role="progressbar"
              aria-valuenow={Math.round(progressPct)}
              aria-valuemin={0}
              aria-valuemax={100}
              onClick={(e) => {
                const rect = e.currentTarget.getBoundingClientRect();
                const ratio = Math.min(1, Math.max(0, (e.clientX - rect.left) / rect.width));
                setProgressSec(ratio * duration);
              }}
              className="h-1.5 w-full rounded-full bg-white/20 cursor-pointer overflow-hidden"
            >
              <div
                className="h-full rounded-full transition-[width] duration-100"
                style={{ width: `${progressPct}%`, backgroundColor: '#C7F07A' }}
              />
            </div>
          </div>
        </div>

        {/* Thumbnail Filmstrip Selector */}
        <div className="bg-white dark:bg-[#141812] border-t border-[#E6E9E0] dark:border-[#232A1E] px-4 py-3 grid grid-cols-2 lg:grid-cols-4 gap-2.5">
          {visibleSlides.map((slide, idx) => {
            const active = idx === activeIndex;
            return (
              <button
                key={slide.id}
                type="button"
                onClick={() => handleSelectSlide(idx)}
                style={active ? { borderColor: 'var(--gc-accent)' } : undefined}
                className={`group flex items-center gap-2.5 p-2 rounded-xl border text-left transition-all ${
                  active
                    ? 'bg-[#EEF3E4] dark:bg-[#1D2814]'
                    : 'bg-[#F8F9F6] dark:bg-[#0E110C] border-[#E6E9E0] dark:border-[#232A1E] hover:border-[var(--gc-accent)]'
                }`}
              >
                <div className="relative w-14 h-10 rounded-lg overflow-hidden shrink-0 bg-[#18181B]">
                  {!failedImages[slide.id] && (
                    <img
                      src={slide.imageSrc}
                      alt={slide.title}
                      referrerPolicy="no-referrer"
                      className="w-full h-full object-cover"
                    />
                  )}
                  {slide.mediaType === 'video' && (
                    <span className="absolute inset-0 bg-black/35 flex items-center justify-center text-white">
                      <Play className="w-3.5 h-3.5 fill-white" />
                    </span>
                  )}
                </div>
                <div className="min-w-0">
                  <p className="text-[10px] font-semibold text-[#64748B] dark:text-zinc-400 truncate">
                    {slide.mediaType === 'video' ? 'Video Reel' : 'Photo'}
                  </p>
                  <p className="text-xs font-bold text-[#18181B] dark:text-white truncate">
                    {slide.title}
                  </p>
                </div>
              </button>
            );
          })}
        </div>
      </div>
    </section>
  );
};
