import React, { useEffect, useMemo, useState } from 'react';
import { motion } from 'motion/react';
import {
  ArrowLeft,
  BatteryCharging,
  Check,
  CheckCircle2,
  Cpu,
  Droplets,
  Heart,
  Layers,
  Lock,
  MessageSquarePlus,
  Minus,
  Monitor,
  PhoneCall,
  Plus,
  Scale,
  Star,
  ThumbsUp,
  Volume2,
  Zap,
} from 'lucide-react';
import { KeyHighlight, Product, ProductReview } from '../types/store';
import { HardwareVisual } from './HardwareVisuals';
import { ReviewModal } from './ReviewModal';

interface ProductDetailViewProps {
  product: Product;
  reviews: ProductReview[];
  initialFinishName?: string;
  isWishlisted: boolean;
  isCompared?: boolean;
  cartLocked?: boolean;
  defaultAuthorName?: string;
  defaultAuthorEmail?: string;
  onBack: () => void;
  onToggleWishlist: (productId: string) => void;
  onToggleCompare?: (productId: string) => void;
  onOpenCompare?: () => void;
  onAddToCart: (product: Product, finishName: string, finishHex: string, quantity: number) => void;
  onReviewSubmitted: (review: ProductReview, updatedProduct: Product) => void;
  onHelpfulVote: (reviewId: string) => void;
}

const HighlightIcon: React.FC<{ icon: KeyHighlight['icon'] }> = ({ icon }) => {
  const cls = 'w-5 h-5 stroke-[1.75]';
  const style = { color: 'var(--gc-accent)' };
  switch (icon) {
    case 'battery':
      return <BatteryCharging className={cls} style={style} />;
    case 'fast-charge':
      return <Zap className={cls} style={style} />;
    case 'call':
      return <PhoneCall className={cls} style={style} />;
    case 'sensor':
      return <Layers className={cls} style={style} />;
    case 'chip':
      return <Cpu className={cls} style={style} />;
    case 'display':
      return <Monitor className={cls} style={style} />;
    case 'water':
      return <Droplets className={cls} style={style} />;
    case 'spatial':
      return <Volume2 className={cls} style={style} />;
  }
};

export const ProductDetailView: React.FC<ProductDetailViewProps> = ({
  product,
  reviews,
  initialFinishName,
  isWishlisted,
  isCompared = false,
  cartLocked = false,
  defaultAuthorName = '',
  defaultAuthorEmail = '',
  onBack,
  onToggleWishlist,
  onToggleCompare,
  onOpenCompare,
  onAddToCart,
  onReviewSubmitted,
  onHelpfulVote,
}) => {
  const [selectedFinishName, setSelectedFinishName] = useState(
    initialFinishName || product.finishes[0].name
  );
  const [quantity, setQuantity] = useState(1);
  const [justAdded, setJustAdded] = useState(false);
  const [isReviewModalOpen, setIsReviewModalOpen] = useState(false);
  const [votedIds, setVotedIds] = useState<string[]>([]);
  const [starFilter, setStarFilter] = useState<number | null>(null);

  useEffect(() => {
    setSelectedFinishName(initialFinishName || product.finishes[0].name);
    setQuantity(1);
    setJustAdded(false);
    setStarFilter(null);
  }, [product, initialFinishName]);

  const activeFinish =
    product.finishes.find((f) => f.name === selectedFinishName) || product.finishes[0];

  const handleAdd = () => {
    onAddToCart(product, activeFinish.name, activeFinish.hex, quantity);
    setJustAdded(true);
    setTimeout(() => setJustAdded(false), 1400);
  };

  // Compute star breakdown (real submitted reviews blended with aggregate baseline)
  const starDistribution = useMemo(() => {
    const counts: Record<number, number> = { 5: 0, 4: 0, 3: 0, 2: 0, 1: 0 };
    if (reviews.length > 0) {
      reviews.forEach((r) => {
        const clamped = Math.min(5, Math.max(1, Math.round(r.rating)));
        counts[clamped] += 1;
      });
    }
    const avg = product.rating;
    const baseRemaining = Math.max(0, product.reviewCount - reviews.length);
    if (baseRemaining > 0) {
      const fiveShare = Math.min(0.86, Math.max(0.35, (avg - 3.2) / 2));
      const fourShare = (1 - fiveShare) * 0.65;
      const threeShare = (1 - fiveShare) * 0.22;
      const twoShare = (1 - fiveShare) * 0.08;
      const oneShare = Math.max(0, 1 - fiveShare - fourShare - threeShare - twoShare);
      counts[5] += Math.round(baseRemaining * fiveShare);
      counts[4] += Math.round(baseRemaining * fourShare);
      counts[3] += Math.round(baseRemaining * threeShare);
      counts[2] += Math.round(baseRemaining * twoShare);
      counts[1] += Math.max(0, Math.round(baseRemaining * oneShare));
    }
    const totalSum = Object.values(counts).reduce((a, b) => a + b, 0) || 1;
    return [5, 4, 3, 2, 1].map((star) => ({
      star,
      count: counts[star],
      pct: Math.round((counts[star] / totalSum) * 100),
    }));
  }, [reviews, product.rating, product.reviewCount]);

  const filteredReviews = useMemo(() => {
    if (starFilter === null) return reviews;
    return reviews.filter((r) => Math.round(r.rating) === starFilter);
  }, [reviews, starFilter]);

  return (
    <div className="max-w-[1280px] mx-auto px-4 sm:px-6 py-8 space-y-8">
      {/* Breadcrumb & Back */}
      <div className="flex items-center justify-between gap-4">
        <button
          type="button"
          onClick={onBack}
          className="inline-flex items-center gap-2 text-sm font-semibold text-[#18181B] dark:text-white hover:text-[var(--gc-accent)] transition-colors"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Back to Catalog</span>
        </button>

        <span className="text-xs text-[#64748B] dark:text-zinc-400 capitalize">
          {product.category} / {product.brand}
        </span>
      </div>

      {/* Main Product Container (Single native page scroll — zero modal clipping) */}
      <motion.div
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.28, ease: 'easeOut' }}
        style={{ borderRadius: 'var(--gc-radius)' }}
        className="bg-white dark:bg-[#181B20] border border-[#E6E9E0] dark:border-[#2A2F37] overflow-hidden grid grid-cols-1 lg:grid-cols-12 items-stretch"
      >
        {/* Left Image Stage */}
        <div className="lg:col-span-6 bg-[#F6F7F4] dark:bg-[#111318] p-6 sm:p-10 flex flex-col justify-between border-b lg:border-b-0 lg:border-r border-[#E6E9E0] dark:border-[#2A2F37]">
          <div className="flex items-center justify-between text-xs text-[#64748B] dark:text-zinc-400">
            <span className="uppercase tracking-wider font-semibold">{product.brand}</span>
            <span className="font-semibold" style={{ color: 'var(--gc-accent)' }}>
              {product.stockStatus}
            </span>
          </div>

          <motion.div
            key={activeFinish.name}
            initial={{ opacity: 0.65, scale: 0.97 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.25 }}
            className="py-8 flex items-center justify-center"
          >
            <HardwareVisual
              type={product.visualType}
              colorHex={activeFinish.hex}
              accentHex={activeFinish.accentHex}
              className="w-full max-w-[320px] h-auto"
            />
          </motion.div>

          <div className="pt-4 border-t border-[#E2E8F0] dark:border-[#2A2F37] flex flex-wrap items-center justify-between gap-4">
            <div>
              <p className="text-[11px] uppercase tracking-wider text-[#64748B] dark:text-zinc-400">
                Selected Finish
              </p>
              <p className="text-sm font-semibold text-[#18181B] dark:text-white">{activeFinish.name}</p>
            </div>
            <div className="flex items-center gap-2.5">
              {product.finishes.map((finish) => {
                const active = finish.name === activeFinish.name;
                return (
                  <button
                    key={finish.name}
                    type="button"
                    onClick={() => setSelectedFinishName(finish.name)}
                    aria-label={`Select ${finish.name}`}
                    className={`w-7 h-7 rounded-full transition-transform ${
                      active
                        ? 'ring-2 ring-offset-2 ring-[var(--gc-accent)] dark:ring-offset-[#111318] scale-105'
                        : 'hover:scale-105'
                    }`}
                    style={{ backgroundColor: finish.hex, border: '1px solid rgba(128,128,128,0.35)' }}
                  />
                );
              })}
            </div>
          </div>
        </div>

        {/* Right Purchase & Spec Module */}
        <div className="lg:col-span-6 p-6 sm:p-10 flex flex-col justify-between gap-6">
          <div>
            <div className="flex items-start justify-between gap-4 mb-2">
              <h1 className="font-display text-2xl sm:text-3xl font-bold text-[#18181B] dark:text-white tracking-tight">
                {product.name}
              </h1>
              <div className="flex items-center gap-2 shrink-0">
                {onToggleCompare && (
                  <button
                    type="button"
                    onClick={() => {
                      if (!isCompared) {
                        onToggleCompare(product.id);
                      } else if (onOpenCompare) {
                        onOpenCompare();
                      }
                    }}
                    style={
                      isCompared
                        ? {
                            backgroundColor: 'var(--gc-accent)',
                            borderColor: 'var(--gc-accent)',
                            color: 'var(--gc-accent-fg)',
                          }
                        : undefined
                    }
                    className={`h-10 px-3 rounded-full border text-xs font-semibold inline-flex items-center gap-1.5 transition-colors ${
                      isCompared
                        ? ''
                        : 'border-[#E2E8F0] dark:border-[#333842] text-[#475569] dark:text-zinc-300 hover:border-[var(--gc-accent)] hover:text-[var(--gc-accent)]'
                    }`}
                  >
                    <Scale className="w-3.5 h-3.5" />
                    <span>{isCompared ? 'View Compare' : 'Compare'}</span>
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => onToggleWishlist(product.id)}
                  aria-label="Toggle saved item"
                  className="w-10 h-10 rounded-full border border-[#E2E8F0] dark:border-[#333842] flex items-center justify-center text-[#64748B] dark:text-zinc-400 hover:text-[#DC2626] shrink-0"
                >
                  <Heart className={`w-4 h-4 ${isWishlisted ? 'fill-[#DC2626] text-[#DC2626]' : ''}`} />
                </button>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-3 mb-5">
              <span
                className="font-display text-2xl font-bold tabular-nums"
                style={{ color: 'var(--gc-accent)' }}
              >
                ${product.price.toFixed(2)}
              </span>
              {product.originalPrice && (
                <span className="text-sm text-[#94A3B8] dark:text-zinc-500 line-through tabular-nums">
                  ${product.originalPrice.toFixed(2)}
                </span>
              )}

              <div className="flex items-center gap-2 ml-auto">
                <a
                  href="#customer-reviews"
                  onClick={(e) => {
                    e.preventDefault();
                    document.getElementById('customer-reviews')?.scrollIntoView({ behavior: 'smooth' });
                  }}
                  className="inline-flex items-center gap-1 text-xs text-[#64748B] dark:text-zinc-400 hover:text-[#18181B] dark:hover:text-white tabular-nums"
                >
                  <Star className="w-3.5 h-3.5 fill-[#F59E0B] text-[#F59E0B]" />
                  <span className="font-semibold text-[#18181B] dark:text-white">
                    {product.rating.toFixed(1)}
                  </span>
                  <span>({product.reviewCount} reviews)</span>
                </a>

                <button
                  type="button"
                  onClick={() => setIsReviewModalOpen(true)}
                  style={{ color: 'var(--gc-accent)' }}
                  className="text-xs font-semibold hover:underline"
                >
                  Rate
                </button>
              </div>
            </div>

            <p className="text-[15px] leading-relaxed text-[#475569] dark:text-zinc-300 mb-6">
              {product.description}
            </p>

            {/* 3-Column Feature Highlights */}
            <div className="grid grid-cols-3 gap-3 mb-6">
              {product.highlights.map((item) => (
                <div
                  key={item.label}
                  style={{ borderRadius: 'var(--gc-radius)' }}
                  className="border border-[#E2E8F0] dark:border-[#2A2F37] bg-[#F8FAFC] dark:bg-[#111318] px-3 py-3.5 flex flex-col items-center text-center gap-1.5"
                >
                  <HighlightIcon icon={item.icon} />
                  <div className="leading-tight">
                    <div className="text-xs font-semibold text-[#18181B] dark:text-white">{item.label}</div>
                    <div className="text-[11px] text-[#64748B] dark:text-zinc-400 mt-0.5">{item.sublabel}</div>
                  </div>
                </div>
              ))}
            </div>

            {/* Technical Specs */}
            <div className="border-t border-[#E5E7EB] dark:border-[#2A2F37] pt-4">
              <h2 className="text-xs uppercase tracking-wider font-semibold text-[#64748B] dark:text-zinc-400 mb-2.5">
                Technical Specifications
              </h2>
              <dl className="divide-y divide-[#F1F5F9] dark:divide-[#242830] text-sm">
                {product.specs.map((spec) => (
                  <div key={spec.label} className="py-2 flex items-center justify-between gap-4">
                    <dt className="text-[#64748B] dark:text-zinc-400">{spec.label}</dt>
                    <dd className="font-medium text-[#18181B] dark:text-white text-right tabular-nums">
                      {spec.value}
                    </dd>
                  </div>
                ))}
              </dl>
            </div>
          </div>

          {/* Add to Cart Row */}
          <div className="pt-4 border-t border-[#E5E7EB] dark:border-[#2A2F37] flex items-center gap-3">
            <div
              style={{ borderRadius: 'var(--gc-radius)' }}
              className={`inline-flex items-center border border-[#CBD5E1] dark:border-[#333842] h-12 px-1 ${
                cartLocked ? 'opacity-50 pointer-events-none' : ''
              }`}
            >
              <button
                type="button"
                disabled={cartLocked}
                onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                aria-label="Decrease quantity"
                className="w-9 h-10 flex items-center justify-center text-[#475569] dark:text-zinc-300 hover:text-[#18181B] dark:hover:text-white"
              >
                <Minus className="w-4 h-4" />
              </button>
              <span className="w-8 text-center text-sm font-semibold tabular-nums">{quantity}</span>
              <button
                type="button"
                disabled={cartLocked}
                onClick={() => setQuantity((q) => Math.min(10, q + 1))}
                aria-label="Increase quantity"
                className="w-9 h-10 flex items-center justify-center text-[#475569] dark:text-zinc-300 hover:text-[#18181B] dark:hover:text-white"
              >
                <Plus className="w-4 h-4" />
              </button>
            </div>

            <motion.button
              type="button"
              disabled={cartLocked}
              aria-disabled={cartLocked ? 'true' : undefined}
              whileTap={cartLocked ? undefined : { scale: 0.98 }}
              onClick={() => {
                if (!cartLocked) handleAdd();
              }}
              style={
                cartLocked
                  ? { borderRadius: 'var(--gc-radius)' }
                  : {
                      backgroundColor: 'var(--gc-accent)',
                      color: 'var(--gc-accent-fg)',
                      borderRadius: 'var(--gc-radius)',
                    }
              }
              className={`flex-1 h-12 text-sm font-semibold transition-opacity inline-flex items-center justify-center gap-2 ${
                cartLocked
                  ? 'border border-[#CBD5E1] dark:border-[#333842] bg-[#F1F5F9] dark:bg-[#1B2017] text-[#64748B] dark:text-zinc-400 cursor-not-allowed'
                  : 'hover:opacity-90'
              }`}
            >
              {cartLocked ? (
                <>
                  <Lock className="w-4 h-4 shrink-0" />
                  <span>Cart Locked — No Access</span>
                </>
              ) : justAdded ? (
                <>
                  <Check className="w-4 h-4" />
                  <span>Added to Cart</span>
                </>
              ) : (
                <span>Add to Cart — ${(product.price * quantity).toFixed(2)}</span>
              )}
            </motion.button>
          </div>
        </div>
      </motion.div>

      {/* Customer Ratings & Feedback Section */}
      <section
        id="customer-reviews"
        style={{ borderRadius: 'var(--gc-radius)' }}
        className="bg-white dark:bg-[#181B20] border border-[#E6E9E0] dark:border-[#2A2F37] p-6 sm:p-8"
      >
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-[#ECEEE7] dark:border-[#242830] pb-5 mb-6">
          <div>
            <h2 className="font-display text-xl sm:text-2xl font-bold text-[#18181B] dark:text-white">
              Customer Ratings &amp; Feedback
            </h2>
            <p className="text-xs text-[#64748B] dark:text-zinc-400 mt-1">
              Real buyer impressions and average star breakdown for {product.name}
            </p>
          </div>

          <button
            type="button"
            onClick={() => setIsReviewModalOpen(true)}
            style={{ backgroundColor: 'var(--gc-accent)', color: 'var(--gc-accent-fg)' }}
            className="inline-flex items-center justify-center gap-2 px-5 h-10 rounded-full text-xs font-semibold hover:opacity-90 transition-opacity shrink-0"
          >
            <MessageSquarePlus className="w-4 h-4" />
            <span>Write a Review</span>
          </button>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
          {/* Left: Average Score & Distribution */}
          <div className="lg:col-span-4 space-y-5">
            <div className="rounded-2xl bg-[#F6F7F4] dark:bg-[#111318] border border-[#ECEEE7] dark:border-[#262B33] p-5">
              <div className="flex items-end gap-3 mb-2">
                <span className="font-display text-5xl font-extrabold text-[#18181B] dark:text-white leading-none tabular-nums">
                  {product.rating.toFixed(1)}
                </span>
                <div className="pb-1">
                  <div className="flex items-center gap-0.5 text-[#F59E0B]">
                    {[1, 2, 3, 4, 5].map((s) => (
                      <Star
                        key={s}
                        className={`w-4 h-4 ${
                          s <= Math.round(product.rating)
                            ? 'fill-[#F59E0B] text-[#F59E0B]'
                            : 'text-[#CBD5E1] dark:text-zinc-700'
                        }`}
                      />
                    ))}
                  </div>
                  <p className="text-xs text-[#64748B] dark:text-zinc-400 mt-1 tabular-nums">
                    Based on {product.reviewCount} ratings
                  </p>
                </div>
              </div>

              <div className="space-y-2 mt-4">
                {starDistribution.map((row) => {
                  const active = starFilter === row.star;
                  return (
                    <button
                      key={row.star}
                      type="button"
                      onClick={() => setStarFilter(active ? null : row.star)}
                      className={`w-full flex items-center gap-2.5 text-xs py-1 px-1.5 rounded-lg transition-colors ${
                        active
                          ? 'bg-[#E9F0DF] dark:bg-[#1D2515]'
                          : 'hover:bg-white dark:hover:bg-[#181B20]'
                      }`}
                    >
                      <span className="w-8 text-left font-semibold text-[#334155] dark:text-zinc-300 tabular-nums">
                        {row.star} ★
                      </span>
                      <div className="flex-1 h-2 rounded-full bg-[#E2E6DC] dark:bg-[#242830] overflow-hidden">
                        <motion.div
                          initial={{ width: 0 }}
                          animate={{ width: `${row.pct}%` }}
                          transition={{ duration: 0.45, ease: 'easeOut' }}
                          className="h-full rounded-full"
                          style={{ backgroundColor: 'var(--gc-accent)' }}
                        />
                      </div>
                      <span className="w-9 text-right text-[#64748B] dark:text-zinc-400 tabular-nums">
                        {row.pct}%
                      </span>
                    </button>
                  );
                })}
              </div>

              {starFilter !== null && (
                <button
                  type="button"
                  onClick={() => setStarFilter(null)}
                  style={{ color: 'var(--gc-accent)' }}
                  className="mt-3 text-xs font-semibold hover:underline"
                >
                  Clear {starFilter}-star filter
                </button>
              )}
            </div>
          </div>

          {/* Right: Customer Feedback List */}
          <div className="lg:col-span-8 space-y-4">
            {filteredReviews.length === 0 ? (
              <div className="rounded-2xl border border-dashed border-[#D8DDD0] dark:border-[#2E3440] p-8 text-center space-y-3">
                <p className="font-display text-base font-bold text-[#18181B] dark:text-white">
                  {starFilter !== null
                    ? `No written ${starFilter}-star reviews yet`
                    : 'No written reviews submitted yet'}
                </p>
                <p className="text-xs text-[#64748B] dark:text-zinc-400 max-w-md mx-auto">
                  Share your hands-on impressions with other Gadget Chapter shoppers.
                </p>
                <button
                  type="button"
                  onClick={() => setIsReviewModalOpen(true)}
                  style={{ backgroundColor: 'var(--gc-accent)', color: 'var(--gc-accent-fg)' }}
                  className="px-4 py-2 rounded-full text-xs font-semibold hover:opacity-90"
                >
                  Write the First Review
                </button>
              </div>
            ) : (
              filteredReviews.map((rev, idx) => {
                const alreadyVoted = votedIds.includes(rev.id);
                return (
                  <motion.article
                    key={rev.id}
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.24, delay: Math.min(idx * 0.04, 0.2) }}
                    className="rounded-2xl border border-[#ECEEE7] dark:border-[#262B33] bg-[#FAFBF8] dark:bg-[#13161B] p-5 space-y-2.5"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div className="flex items-center gap-2.5">
                        <div className="flex items-center gap-0.5 text-[#F59E0B]">
                          {[1, 2, 3, 4, 5].map((s) => (
                            <Star
                              key={s}
                              className={`w-3.5 h-3.5 ${
                                s <= rev.rating
                                  ? 'fill-[#F59E0B] text-[#F59E0B]'
                                  : 'text-[#CBD5E1] dark:text-zinc-700'
                              }`}
                            />
                          ))}
                        </div>
                        <span className="text-xs font-bold text-[#18181B] dark:text-white">
                          {rev.authorName}
                        </span>
                        {rev.verifiedPurchase && (
                          <span
                            className="inline-flex items-center gap-1 text-[11px] font-semibold"
                            style={{ color: 'var(--gc-accent)' }}
                          >
                            <CheckCircle2 className="w-3 h-3" />
                            <span>Verified Buyer</span>
                          </span>
                        )}
                      </div>
                      <span className="text-[11px] text-[#64748B] dark:text-zinc-400">
                        {rev.createdAt}
                      </span>
                    </div>

                    <h3 className="font-display text-sm font-bold text-[#18181B] dark:text-white">
                      {rev.title}
                    </h3>
                    <p className="text-xs sm:text-sm text-[#475569] dark:text-zinc-300 leading-relaxed">
                      {rev.comment}
                    </p>

                    <div className="pt-1 flex items-center justify-end">
                      <button
                        type="button"
                        disabled={alreadyVoted}
                        onClick={() => {
                          setVotedIds((prev) => [...prev, rev.id]);
                          onHelpfulVote(rev.id);
                        }}
                        className={`inline-flex items-center gap-1.5 text-xs px-3 py-1 rounded-full border transition-colors ${
                          alreadyVoted
                            ? 'border-[var(--gc-accent)] text-[var(--gc-accent)] bg-[#EEF3E4] dark:bg-[#1D2515]'
                            : 'border-[#E2E6DC] dark:border-[#2C313B] text-[#64748B] dark:text-zinc-400 hover:border-[var(--gc-accent)]'
                        }`}
                      >
                        <ThumbsUp className="w-3 h-3" />
                        <span className="tabular-nums">Helpful ({rev.helpfulCount})</span>
                      </button>
                    </div>
                  </motion.article>
                );
              })
            )}
          </div>
        </div>
      </section>

      {/* Customer Review & Rating Submission Modal */}
      <ReviewModal
        isOpen={isReviewModalOpen}
        product={product}
        defaultAuthorName={defaultAuthorName}
        defaultAuthorEmail={defaultAuthorEmail}
        onClose={() => setIsReviewModalOpen(false)}
        onSubmitted={(rev, updatedProduct) => onReviewSubmitted(rev, updatedProduct)}
      />
    </div>
  );
};
