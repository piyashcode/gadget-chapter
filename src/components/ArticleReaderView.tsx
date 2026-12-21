import React from 'react';
import { ArrowLeft, Bookmark, Plus } from 'lucide-react';
import { Product, TechArticle } from '../types/store';
import { ArticleCoverVisual, HardwareVisual } from './HardwareVisuals';

interface ArticleReaderViewProps {
  article: TechArticle;
  products: Product[];
  isBookmarked: boolean;
  onBack: () => void;
  onToggleBookmark: (articleId: string) => void;
  onSelectProduct: (product: Product) => void;
  onQuickAddProduct: (product: Product) => void;
}

export const ArticleReaderView: React.FC<ArticleReaderViewProps> = ({
  article,
  products,
  isBookmarked,
  onBack,
  onToggleBookmark,
  onSelectProduct,
  onQuickAddProduct,
}) => {
  const mentionedProducts = products.filter((p) => article.mentionedProductIds.includes(p.id));
  const maxBenchmark = article.benchmark
    ? Math.max(article.benchmark.scoreA, article.benchmark.scoreB)
    : 1;

  return (
    <div className="max-w-[920px] mx-auto px-4 sm:px-6 py-8">
      <div className="flex items-center justify-between gap-4 mb-6">
        <button
          type="button"
          onClick={onBack}
          className="inline-flex items-center gap-2 text-sm font-semibold text-[#18181B] dark:text-white hover:text-[var(--gc-accent)]"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Back to Journal</span>
        </button>

        <button
          type="button"
          onClick={() => onToggleBookmark(article.id)}
          style={{ borderRadius: 'var(--gc-radius)' }}
          className="inline-flex items-center gap-1.5 px-3.5 py-1.5 border border-[#CBD5E1] dark:border-[#333842] bg-white dark:bg-[#181B20] text-xs font-semibold text-[#18181B] dark:text-white hover:border-[var(--gc-accent)]"
        >
          <Bookmark
            className="w-3.5 h-3.5"
            style={
              isBookmarked ? { fill: 'var(--gc-accent)', color: 'var(--gc-accent)' } : undefined
            }
          />
          <span>{isBookmarked ? 'Saved' : 'Save Story'}</span>
        </button>
      </div>

      <article
        style={{ borderRadius: 'var(--gc-radius)' }}
        className="bg-white dark:bg-[#181B20] border border-[#E5E7EB] dark:border-[#2A2F37] overflow-hidden"
      >
        <div className="aspect-[16/7] bg-[#18181B] overflow-hidden">
          <ArticleCoverVisual variant={article.coverVariant} className="w-full h-full object-cover" />
        </div>

        <div className="px-6 sm:px-12 py-10 max-w-[72ch] mx-auto">
          <div className="flex flex-wrap items-center gap-2 text-xs text-[#64748B] dark:text-zinc-400 mb-4">
            <span className="font-semibold" style={{ color: 'var(--gc-accent)' }}>
              {article.topic}
            </span>
            <span aria-hidden="true">·</span>
            <span>{article.publishedAt}</span>
            <span aria-hidden="true">·</span>
            <span>{article.readTime}</span>
          </div>

          <h1 className="font-display text-2xl sm:text-3xl font-bold text-[#18181B] dark:text-white tracking-tight text-balance mb-4">
            {article.title}
          </h1>

          <p className="text-base sm:text-lg text-[#475569] dark:text-zinc-300 leading-relaxed mb-6">
            {article.deck}
          </p>

          <div className="pb-6 mb-8 border-b border-[#E5E7EB] dark:border-[#2A2F37] text-xs text-[#64748B] dark:text-zinc-400">
            By <span className="font-semibold text-[#18181B] dark:text-white">{article.author.name}</span> —{' '}
            {article.author.role}
          </div>

          <div
            style={{ borderRadius: 'var(--gc-radius)' }}
            className="border border-[#E2E8F0] dark:border-[#2A2F37] bg-[#F8FAFC] dark:bg-[#111318] p-6 mb-8"
          >
            <h2 className="text-xs uppercase tracking-wider font-semibold text-[#64748B] dark:text-zinc-400 mb-3">
              Key Lab Takeaways
            </h2>
            <ul className="space-y-2.5 text-sm text-[#18181B] dark:text-zinc-200 leading-relaxed">
              {article.keyTakeaways.map((point, idx) => (
                <li key={idx} className="flex items-start gap-2.5">
                  <span
                    className="font-mono text-xs pt-0.5 tabular-nums font-semibold"
                    style={{ color: 'var(--gc-accent)' }}
                  >
                    0{idx + 1}.
                  </span>
                  <span>{point}</span>
                </li>
              ))}
            </ul>
          </div>

          <div className="space-y-7 mb-10">
            {article.sections.map((section) => (
              <section key={section.heading}>
                <h2 className="font-display text-lg font-bold text-[#18181B] dark:text-white mb-2.5">
                  {section.heading}
                </h2>
                {section.paragraphs.map((p, idx) => (
                  <p key={idx} className="text-[15px] text-[#334155] dark:text-zinc-300 leading-[1.75] mb-3">
                    {p}
                  </p>
                ))}
              </section>
            ))}
          </div>

          {article.benchmark && (
            <div
              style={{ borderRadius: 'var(--gc-radius)' }}
              className="border border-[#E2E8F0] dark:border-[#2A2F37] p-6 mb-10"
            >
              <h2 className="text-xs uppercase tracking-wider font-semibold text-[#64748B] dark:text-zinc-400 mb-4">
                {article.benchmark.label}
              </h2>
              <div className="space-y-4">
                <div>
                  <div className="flex items-center justify-between text-sm mb-1.5">
                    <span className="font-medium text-[#18181B] dark:text-white">
                      {article.benchmark.deviceA}
                    </span>
                    <span
                      className="font-mono font-semibold tabular-nums"
                      style={{ color: 'var(--gc-accent)' }}
                    >
                      {article.benchmark.scoreA} {article.benchmark.unit}
                    </span>
                  </div>
                  <div className="h-2.5 rounded-full bg-[#F1F5F9] dark:bg-[#22262E] overflow-hidden">
                    <div
                      className="h-full rounded-full"
                      style={{
                        width: `${(article.benchmark.scoreA / maxBenchmark) * 100}%`,
                        backgroundColor: 'var(--gc-accent)',
                      }}
                    />
                  </div>
                </div>
                <div>
                  <div className="flex items-center justify-between text-sm mb-1.5">
                    <span className="font-medium text-[#475569] dark:text-zinc-400">
                      {article.benchmark.deviceB}
                    </span>
                    <span className="font-mono font-semibold text-[#475569] dark:text-zinc-400 tabular-nums">
                      {article.benchmark.scoreB} {article.benchmark.unit}
                    </span>
                  </div>
                  <div className="h-2.5 rounded-full bg-[#F1F5F9] dark:bg-[#22262E] overflow-hidden">
                    <div
                      className="h-full bg-[#64748B] rounded-full"
                      style={{ width: `${(article.benchmark.scoreB / maxBenchmark) * 100}%` }}
                    />
                  </div>
                </div>
              </div>
            </div>
          )}

          {mentionedProducts.length > 0 && (
            <div className="pt-8 border-t border-[#E5E7EB] dark:border-[#2A2F37]">
              <h2 className="text-xs uppercase tracking-wider font-semibold text-[#64748B] dark:text-zinc-400 mb-4">
                Hardware Tested in This Story
              </h2>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {mentionedProducts.map((product) => (
                  <div
                    key={product.id}
                    style={{ borderRadius: 'var(--gc-radius)' }}
                    className="border border-[#E2E8F0] dark:border-[#2A2F37] p-3.5 flex items-center gap-3.5 hover:border-[var(--gc-accent)] transition-colors"
                  >
                    <button
                      type="button"
                      onClick={() => onSelectProduct(product)}
                      className="w-16 h-16 rounded-md bg-[#F8FAFC] dark:bg-[#111318] p-2 shrink-0"
                    >
                      <HardwareVisual
                        type={product.visualType}
                        colorHex={product.finishes[0].hex}
                        accentHex={product.finishes[0].accentHex}
                      />
                    </button>
                    <div className="min-w-0 flex-1">
                      <button
                        type="button"
                        onClick={() => onSelectProduct(product)}
                        className="text-left text-sm font-semibold text-[#18181B] dark:text-white hover:text-[var(--gc-accent)] truncate block w-full"
                      >
                        {product.name}
                      </button>
                      <p
                        className="text-xs font-bold tabular-nums mt-0.5"
                        style={{ color: 'var(--gc-accent)' }}
                      >
                        ${product.price.toFixed(2)}
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => onQuickAddProduct(product)}
                      aria-label={`Add ${product.name} to cart`}
                      style={{ backgroundColor: 'var(--gc-accent)', borderRadius: 'var(--gc-radius)' }}
                      className="w-9 h-9 hover:opacity-90 text-white flex items-center justify-center shrink-0"
                    >
                      <Plus className="w-4 h-4" />
                    </button>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </article>
    </div>
  );
};
