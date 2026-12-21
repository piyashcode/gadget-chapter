import React, { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { MessageSquarePlus, Star, X } from 'lucide-react';
import { Product, ProductReview } from '../types/store';

interface ReviewModalProps {
  isOpen: boolean;
  product: Product;
  defaultAuthorName?: string;
  defaultAuthorEmail?: string;
  onClose: () => void;
  onSubmitted: (review: ProductReview, updatedProduct: Product) => void;
}

const RATING_LABELS: Record<number, string> = {
  1: '1 — Poor',
  2: '2 — Fair',
  3: '3 — Good',
  4: '4 — Great',
  5: '5 — Exceptional',
};

export const ReviewModal: React.FC<ReviewModalProps> = ({
  isOpen,
  product,
  defaultAuthorName = '',
  defaultAuthorEmail = '',
  onClose,
  onSubmitted,
}) => {
  const [rating, setRating] = useState(5);
  const [hoverRating, setHoverRating] = useState<number | null>(null);
  const [authorName, setAuthorName] = useState(defaultAuthorName);
  const [authorEmail, setAuthorEmail] = useState(defaultAuthorEmail);
  const [title, setTitle] = useState('');
  const [comment, setComment] = useState('');
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (defaultAuthorName && !authorName) setAuthorName(defaultAuthorName);
    if (defaultAuthorEmail && !authorEmail) setAuthorEmail(defaultAuthorEmail);
  }, [defaultAuthorName, defaultAuthorEmail, authorName, authorEmail]);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && isOpen) onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isOpen, onClose]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setSubmitting(true);

    try {
      const res = await fetch(`/api/products/${encodeURIComponent(product.id)}/reviews`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          authorName,
          authorEmail,
          rating,
          title,
          comment,
        }),
      });
      const data = await res.json().catch(() => null);
      if (!res.ok) {
        setError(data?.error || 'Could not publish your review.');
        setSubmitting(false);
        return;
      }

      onSubmitted(data.review, data.product);
      setTitle('');
      setComment('');
      setRating(5);
      setSubmitting(false);
      onClose();
    } catch {
      setError('Network error while saving your review. Please try again.');
      setSubmitting(false);
    }
  };

  const activeStarDisplay = hoverRating ?? rating;

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.2 }}
          onClick={onClose}
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-xs"
          role="dialog"
          aria-modal="true"
          aria-label={`Write a review for ${product.name}`}
        >
          <motion.div
            initial={{ opacity: 0, scale: 0.94, y: 16 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.95, y: 12 }}
            transition={{ type: 'spring', stiffness: 360, damping: 28 }}
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-[520px] max-h-[88dvh] overflow-y-auto overscroll-y-contain rounded-3xl bg-white dark:bg-[#181B20] border border-[#E6E9E0] dark:border-[#2A2F37] shadow-2xl text-[#18181B] dark:text-white"
          >
            {/* Header */}
            <div className="px-6 py-5 border-b border-[#ECEEE7] dark:border-[#242830] flex items-start justify-between gap-4">
              <div>
                <div
                  className="inline-flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider mb-1"
                  style={{ color: 'var(--gc-accent)' }}
                >
                  <MessageSquarePlus className="w-3.5 h-3.5" />
                  <span>Customer Feedback</span>
                </div>
                <h2 className="font-display text-lg font-bold text-[#18181B] dark:text-white leading-snug">
                  Review {product.name}
                </h2>
              </div>

              <button
                type="button"
                onClick={onClose}
                aria-label="Close review modal"
                className="w-9 h-9 rounded-full hover:bg-[#F3F5EE] dark:hover:bg-[#22262E] flex items-center justify-center text-[#64748B] dark:text-zinc-400 shrink-0"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Form */}
            <form onSubmit={handleSubmit} className="p-6 space-y-4">
              {/* Interactive Star Rating Selector */}
              <div className="rounded-2xl bg-[#F6F7F4] dark:bg-[#111318] border border-[#ECEEE7] dark:border-[#262B33] p-4">
                <div className="flex items-center justify-between gap-2 mb-2.5">
                  <span className="text-xs font-semibold text-[#334155] dark:text-zinc-300">
                    Your Overall Rating
                  </span>
                  <span
                    className="text-xs font-bold tabular-nums"
                    style={{ color: 'var(--gc-accent)' }}
                  >
                    {RATING_LABELS[activeStarDisplay]}
                  </span>
                </div>

                <div className="flex items-center gap-2">
                  {[1, 2, 3, 4, 5].map((star) => {
                    const filled = star <= activeStarDisplay;
                    return (
                      <motion.button
                        key={star}
                        type="button"
                        whileHover={{ scale: 1.14 }}
                        whileTap={{ scale: 0.92 }}
                        onMouseEnter={() => setHoverRating(star)}
                        onMouseLeave={() => setHoverRating(null)}
                        onClick={() => setRating(star)}
                        aria-label={`Rate ${star} out of 5 stars`}
                        className="p-1 focus-visible:outline-2 focus-visible:outline-[var(--gc-accent)] rounded-md"
                      >
                        <Star
                          className={`w-7 h-7 transition-colors ${
                            filled
                              ? 'fill-[#F59E0B] text-[#F59E0B]'
                              : 'text-[#CBD5E1] dark:text-zinc-700'
                          }`}
                        />
                      </motion.button>
                    );
                  })}
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-[#334155] dark:text-zinc-300 mb-1.5">
                    Your Name
                  </label>
                  <input
                    type="text"
                    required
                    minLength={2}
                    maxLength={80}
                    value={authorName}
                    onChange={(e) => setAuthorName(e.target.value)}
                    placeholder="Alex Mercer"
                    className="w-full h-10 px-3.5 rounded-xl border border-[#CBD5E1] dark:border-[#333842] bg-white dark:bg-[#111318] text-sm focus:outline-none focus:border-[var(--gc-accent)]"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-[#334155] dark:text-zinc-300 mb-1.5">
                    Email (Optional · Verified check)
                  </label>
                  <input
                    type="email"
                    value={authorEmail}
                    onChange={(e) => setAuthorEmail(e.target.value)}
                    placeholder="alex@gmail.com"
                    className="w-full h-10 px-3.5 rounded-xl border border-[#CBD5E1] dark:border-[#333842] bg-white dark:bg-[#111318] text-sm focus:outline-none focus:border-[var(--gc-accent)]"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#334155] dark:text-zinc-300 mb-1.5">
                  Review Headline
                </label>
                <input
                  type="text"
                  required
                  minLength={3}
                  maxLength={120}
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder="Summarize your experience in a few words"
                  className="w-full h-10 px-3.5 rounded-xl border border-[#CBD5E1] dark:border-[#333842] bg-white dark:bg-[#111318] text-sm focus:outline-none focus:border-[var(--gc-accent)]"
                />
              </div>

              <div>
                <div className="flex items-center justify-between mb-1.5">
                  <label className="text-xs font-semibold text-[#334155] dark:text-zinc-300">
                    Detailed Feedback
                  </label>
                  <span className="text-[11px] text-[#64748B] dark:text-zinc-400 tabular-nums">
                    {comment.length}/800
                  </span>
                </div>
                <textarea
                  rows={4}
                  required
                  minLength={8}
                  maxLength={800}
                  value={comment}
                  onChange={(e) => setComment(e.target.value)}
                  placeholder="Share build quality, real-world battery life, comfort, or performance impressions..."
                  className="w-full p-3.5 rounded-xl border border-[#CBD5E1] dark:border-[#333842] bg-white dark:bg-[#111318] text-sm focus:outline-none focus:border-[var(--gc-accent)]"
                />
              </div>

              {error && (
                <p className="text-xs font-medium text-[#DC2626] dark:text-red-400">{error}</p>
              )}

              <div className="pt-2 flex items-center justify-end gap-2.5">
                <button
                  type="button"
                  onClick={onClose}
                  className="px-4 h-10 rounded-full border border-[#CBD5E1] dark:border-[#333842] text-xs font-semibold text-[#475569] dark:text-zinc-300 hover:bg-[#F3F5EE] dark:hover:bg-[#22262E]"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={submitting}
                  style={{ backgroundColor: 'var(--gc-accent)', color: 'var(--gc-accent-fg)' }}
                  className="px-6 h-10 rounded-full text-xs font-semibold hover:opacity-90 disabled:opacity-60 transition-opacity"
                >
                  {submitting ? 'Publishing...' : 'Submit Review'}
                </button>
              </div>
            </form>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};
