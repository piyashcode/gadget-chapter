import React, { useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { ArrowRight, Check, Copy, X } from 'lucide-react';
import adBannerImg from '../assets/images/ad_banner_flagship_bundle_1797288835237.jpg';
import { WebsiteSettings } from '../types/store';

interface PromoAdBannerProps {
  settings: WebsiteSettings;
  onShopDeals: () => void;
}

export const PromoAdBanner: React.FC<PromoAdBannerProps> = ({ settings, onShopDeals }) => {
  const [dismissed, setDismissed] = useState(false);
  const [copied, setCopied] = useState(false);
  const [imageBroken, setImageBroken] = useState(false);

  const promoCode = (settings.promoCode || 'CHAPTER10').toUpperCase();

  const handleCopyCode = () => {
    if (navigator.clipboard?.writeText) {
      navigator.clipboard.writeText(promoCode).catch(() => {});
    }
    setCopied(true);
    window.setTimeout(() => setCopied(false), 2000);
  };

  return (
    <AnimatePresence>
      {!dismissed && (
        <motion.section
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.98 }}
          transition={{ duration: 0.28, ease: [0.16, 1, 0.3, 1] }}
          className="max-w-[1280px] mx-auto px-4 sm:px-6 pt-1 pb-9"
          aria-label="Promotional Campaign Banner"
        >
          <div className="relative rounded-3xl overflow-hidden bg-gradient-to-br from-[#23340B] via-[#2F4610] to-[#1A2608] border border-[#3E5C15] text-white shadow-sm">
            <button
              type="button"
              onClick={() => setDismissed(true)}
              aria-label="Dismiss advertisement banner"
              className="absolute top-3.5 right-3.5 z-20 w-8 h-8 rounded-full bg-black/35 hover:bg-black/55 text-white/85 hover:text-white flex items-center justify-center transition-colors"
            >
              <X className="w-4 h-4" />
            </button>

            <div className="grid grid-cols-1 lg:grid-cols-12 items-stretch">
              {/* Left Editorial Campaign Column */}
              <div className="lg:col-span-7 p-6 sm:p-9 lg:p-10 flex flex-col justify-between gap-5">
                <div>
                  <div className="flex items-center gap-2 text-[11px] font-semibold tracking-wider uppercase text-[#C7F07A] mb-2.5">
                    <span>Sponsored Spotlight</span>
                    <span aria-hidden="true">·</span>
                    <span>Save {settings.promoDiscountPercent}% Storewide</span>
                  </div>

                  <h2 className="font-display text-2xl sm:text-3xl font-bold leading-tight tracking-tight text-balance">
                    Upgrade Your Audio, Phone & Watch Ecosystem
                  </h2>
                  <p className="text-sm text-white/80 mt-2.5 max-w-xl leading-relaxed">
                    Bundle studio headphones, flagship smartphones, or titanium wearables and enjoy
                    free express delivery over ${settings.freeShippingThreshold}.
                  </p>
                </div>

                <div className="flex flex-wrap items-center gap-3 pt-1">
                  <motion.button
                    type="button"
                    whileHover={{ scale: 1.04 }}
                    whileTap={{ scale: 0.96 }}
                    onClick={onShopDeals}
                    className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-[#C7F07A] hover:bg-[#D5F696] text-[#141E06] text-xs sm:text-sm font-bold shadow-sm transition-colors whitespace-nowrap"
                  >
                    <span>Shop Deals Now</span>
                    <ArrowRight className="w-4 h-4" />
                  </motion.button>

                  <motion.button
                    type="button"
                    whileHover={{ scale: 1.03 }}
                    whileTap={{ scale: 0.97 }}
                    onClick={handleCopyCode}
                    className="inline-flex items-center gap-2 px-4 py-2.5 rounded-full bg-white/10 hover:bg-white/20 border border-white/20 text-white text-xs font-semibold transition-colors whitespace-nowrap"
                  >
                    {copied ? (
                      <>
                        <Check className="w-3.5 h-3.5 text-[#C7F07A]" />
                        <span>Copied {promoCode}</span>
                      </>
                    ) : (
                      <>
                        <Copy className="w-3.5 h-3.5 text-[#C7F07A]" />
                        <span className="font-mono">Code: {promoCode}</span>
                      </>
                    )}
                  </motion.button>
                </div>
              </div>

              {/* Right Campaign Visual */}
              <div className="lg:col-span-5 relative min-h-[200px] lg:min-h-[250px] overflow-hidden">
                {!imageBroken ? (
                  <img
                    src={adBannerImg}
                    alt="Flagship headphones, smartphone, and titanium watch bundle"
                    referrerPolicy="no-referrer"
                    onError={() => setImageBroken(true)}
                    className="w-full h-full object-cover"
                  />
                ) : (
                  <div className="w-full h-full bg-[#2C3F10]" />
                )}
                <div className="absolute inset-0 bg-gradient-to-r from-[#21300A] via-[#21300A]/30 to-transparent lg:block hidden" />
              </div>
            </div>
          </div>
        </motion.section>
      )}
    </AnimatePresence>
  );
};
