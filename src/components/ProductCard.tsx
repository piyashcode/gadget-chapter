import React, { useState } from 'react';
import { motion } from 'motion/react';
import { Heart, Lock, Scale, ShoppingCart, Star } from 'lucide-react';
import { Product } from '../types/store';
import { HardwareVisual } from './HardwareVisuals';

interface ProductCardProps {
  product: Product;
  isWishlisted: boolean;
  isCompared?: boolean;
  cartLocked?: boolean;
  onSelect: (product: Product, finishName: string) => void;
  onQuickAdd: (product: Product, finishName: string, finishHex: string) => void;
  onToggleWishlist: (productId: string) => void;
  onToggleCompare?: (productId: string) => void;
}

function formatReviewCount(count: number): string {
  if (count >= 1000) {
    const k = count / 1000;
    return `${Number.isInteger(k) ? k : k.toFixed(1)}k+`;
  }
  return String(count);
}

export const ProductCard: React.FC<ProductCardProps> = ({
  product,
  isWishlisted,
  isCompared = false,
  cartLocked = false,
  onSelect,
  onQuickAdd,
  onToggleWishlist,
  onToggleCompare,
}) => {
  const [selectedFinishIdx, setSelectedFinishIdx] = useState(0);
  const currentFinish = product.finishes[selectedFinishIdx] || product.finishes[0];

  const discountPct =
    product.originalPrice && product.originalPrice > product.price
      ? Math.round(((product.originalPrice - product.price) / product.originalPrice) * 100)
      : null;

  return (
    <motion.article
      whileHover={{ y: -3 }}
      transition={{ duration: 0.2, ease: 'easeOut' }}
      style={{ borderRadius: 'var(--gc-radius)' }}
      className="group bg-white dark:bg-[#141812] border border-[#E9ECE4] dark:border-[#232A1E] p-3.5 hover:border-[var(--gc-accent)] hover:shadow-[0_10px_28px_rgba(67,102,20,0.09)] dark:hover:shadow-[0_12px_28px_rgba(0,0,0,0.45)] transition-colors transition-shadow duration-200 flex flex-col"
    >
      {/* Product studio image stage */}
      <div className="relative rounded-xl bg-[#F6F7F4] dark:bg-[#0E110C] aspect-[4/3] overflow-hidden mb-3.5">
        {discountPct ? (
          <span
            style={{ backgroundColor: 'var(--gc-accent)', color: 'var(--gc-accent-fg)' }}
            className="absolute top-2.5 left-2.5 z-10 text-[11px] font-bold px-2 py-0.5 rounded-md tabular-nums"
          >
            -{discountPct}%
          </span>
        ) : product.stockStatus === 'Limited Run' ? (
          <span className="absolute top-2.5 left-2.5 z-10 bg-[#18181B] dark:bg-zinc-700 text-white text-[10px] font-semibold px-2 py-0.5 rounded-md">
            Limited
          </span>
        ) : null}

        <button
          type="button"
          onClick={() => onSelect(product, currentFinish.name)}
          className="w-full h-full flex items-center justify-center p-3 focus-visible:outline-2 focus-visible:outline-[var(--gc-accent)]"
          aria-label={`View ${product.name}`}
        >
          <HardwareVisual
            type={product.visualType}
            colorHex={currentFinish.hex}
            accentHex={currentFinish.accentHex}
            className="w-full h-full transition-transform duration-300 group-hover:scale-[1.05]"
          />
        </button>

        <div className="absolute top-2.5 right-2.5 flex items-center gap-1.5">
          {onToggleCompare && (
            <button
              type="button"
              onClick={() => onToggleCompare(product.id)}
              aria-label={isCompared ? `Remove ${product.name} from compare` : `Compare ${product.name}`}
              title="Compare specs"
              style={isCompared ? { backgroundColor: 'var(--gc-accent)', borderColor: 'var(--gc-accent)' } : undefined}
              className={`w-7 h-7 rounded-full border flex items-center justify-center transition-all ${
                isCompared
                  ? 'text-white opacity-100'
                  : 'bg-white/90 dark:bg-[#1E222A]/90 border-[#E5E8DF] dark:border-[#323844] text-[#64748B] dark:text-zinc-400 hover:text-[var(--gc-accent)] opacity-90 sm:opacity-0 sm:group-hover:opacity-100 focus:opacity-100'
              }`}
            >
              <Scale className="w-3.5 h-3.5" />
            </button>
          )}
          <button
            type="button"
            onClick={() => onToggleWishlist(product.id)}
            aria-label={isWishlisted ? `Remove ${product.name} from wishlist` : `Save ${product.name}`}
            className="w-7 h-7 rounded-full bg-white/90 dark:bg-[#1E222A]/90 border border-[#E5E8DF] dark:border-[#323844] flex items-center justify-center text-[#64748B] dark:text-zinc-400 hover:text-[#DC2626] opacity-90 sm:opacity-0 sm:group-hover:opacity-100 focus:opacity-100 transition-opacity"
          >
            <Heart className={`w-3.5 h-3.5 ${isWishlisted ? 'fill-[#DC2626] text-[#DC2626]' : ''}`} />
          </button>
        </div>
      </div>

      {/* Product Title */}
      <button
        type="button"
        onClick={() => onSelect(product, currentFinish.name)}
        className="text-left font-display text-sm font-bold text-[#18181B] dark:text-white hover:text-[var(--gc-accent)] transition-colors line-clamp-2 leading-snug mb-1.5 min-h-[2.5rem]"
      >
        {product.name}
      </button>

      {/* Single Star + Rating + Count + Swatches */}
      <div className="flex items-center justify-between gap-2 mb-3">
        <div className="flex items-center gap-1">
          <Star className="w-3.5 h-3.5 fill-[#F59E0B] text-[#F59E0B] shrink-0" />
          <span className="text-xs font-bold text-[#18181B] dark:text-zinc-100 tabular-nums">
            {product.rating.toFixed(1)}
          </span>
          <span className="text-[11px] text-[#71717A] dark:text-zinc-400 tabular-nums">
            ({formatReviewCount(product.reviewCount)})
          </span>
        </div>

        {product.finishes.length > 1 && (
          <div className="flex items-center gap-1">
            {product.finishes.slice(0, 3).map((finish, idx) => (
              <button
                key={finish.name}
                type="button"
                onClick={() => setSelectedFinishIdx(idx)}
                title={finish.name}
                aria-label={`Select ${finish.name}`}
                className={`w-2.5 h-2.5 rounded-full transition-transform ${
                  idx === selectedFinishIdx
                    ? 'ring-2 ring-offset-1 ring-[var(--gc-accent)] dark:ring-offset-[#181B20]'
                    : 'opacity-75 hover:opacity-100'
                }`}
                style={{ backgroundColor: finish.hex, border: '1px solid rgba(128,128,128,0.35)' }}
              />
            ))}
          </div>
        )}
      </div>

      {/* Price + Compact Cart Button */}
      <div className="mt-auto flex items-center justify-between gap-2">
        <div className="flex items-baseline gap-1.5 min-w-0">
          <span
            className="text-[15px] font-bold tabular-nums"
            style={{ color: 'var(--gc-accent)' }}
          >
            ${product.price.toFixed(2)}
          </span>
          {product.originalPrice && (
            <span className="text-xs text-[#94A3B8] dark:text-zinc-500 line-through tabular-nums">
              ${product.originalPrice.toFixed(2)}
            </span>
          )}
        </div>

        <motion.button
          type="button"
          disabled={cartLocked}
          aria-disabled={cartLocked ? 'true' : undefined}
          whileTap={cartLocked ? undefined : { scale: 0.92 }}
          onClick={() => {
            if (!cartLocked) onQuickAdd(product, currentFinish.name, currentFinish.hex);
          }}
          title={cartLocked ? 'Cart Locked — No Access' : `Add ${product.name} to cart`}
          aria-label={cartLocked ? `Cart locked for ${product.name}` : `Add ${product.name} to cart`}
          className={`w-9 h-9 rounded-lg flex items-center justify-center transition-colors shrink-0 ${
            cartLocked
              ? 'bg-[#F1F5F9] dark:bg-[#1B2017] text-[#94A3B8] dark:text-zinc-500 border border-[#E2E8F0] dark:border-[#262B34] opacity-65 cursor-not-allowed'
              : 'bg-[#F1F3ED] dark:bg-[#1B2117] text-[#18181B] dark:text-zinc-100 hover:bg-[var(--gc-accent)] hover:text-[var(--gc-accent-fg)]'
          }`}
        >
          {cartLocked ? <Lock className="w-4 h-4" /> : <ShoppingCart className="w-4 h-4" />}
        </motion.button>
      </div>
    </motion.article>
  );
};
