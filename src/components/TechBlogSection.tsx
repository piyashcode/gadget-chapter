import React, { useState } from 'react';
import { ArrowRight, Bookmark } from 'lucide-react';
import { BLOG_TOPICS } from '../data/articles';
import { BlogTopic, TechArticle } from '../types/store';
import { ArticleCoverVisual } from './HardwareVisuals';

interface TechBlogSectionProps {
  heading?: string;
  articles: TechArticle[];
  bookmarkedIds: string[];
  onToggleBookmark: (articleId: string) => void;
  onOpenArticle: (article: TechArticle) => void;
}

export const TechBlogSection: React.FC<TechBlogSectionProps> = ({
  heading = 'The Chapter Journal',
  articles,
  bookmarkedIds,
  onToggleBookmark,
  onOpenArticle,
}) => {
  const [selectedTopic, setSelectedTopic] = useState<BlogTopic>('All Stories');

  const filtered =
    selectedTopic === 'All Stories'
      ? articles
      : articles.filter((a) => a.topic === selectedTopic);

  const leadArticle = filtered[0];
  const secondaryArticles = filtered.slice(1);

  return (
    <section
      id="journal"
      className="max-w-[1280px] mx-auto px-4 sm:px-6 py-12"
    >
      {/* Section Header */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 border-b border-[#E4E7DE] dark:border-[#242830] pb-3 mb-7">
        <div>
          <h2 className="font-display text-xl sm:text-2xl font-bold text-[#18181B] dark:text-white tracking-tight">
            {heading}
          </h2>
          <p className="text-xs text-[#64748B] dark:text-zinc-400 mt-0.5">
            Hands-on engineering notes, teardowns, and buying guides
          </p>
        </div>

        <div className="flex items-center gap-2 overflow-x-auto pt-2 md:pt-0">
          {BLOG_TOPICS.map((topic) => {
            const active = selectedTopic === topic;
            return (
              <button
                key={topic}
                type="button"
                onClick={() => setSelectedTopic(topic)}
                style={
                  active
                    ? { backgroundColor: 'var(--gc-accent)', borderRadius: 'var(--gc-radius)' }
                    : { borderRadius: 'var(--gc-radius)' }
                }
                className={`px-3 py-1.5 text-xs font-semibold whitespace-nowrap shrink-0 transition-colors ${
                  active
                    ? 'text-white'
                    : 'bg-[#F1F5F9] dark:bg-[#181B20] border border-transparent dark:border-[#2A2F37] text-[#475569] dark:text-zinc-300 hover:text-[#18181B] dark:hover:text-white'
                }`}
              >
                {topic}
              </button>
            );
          })}
        </div>
      </div>

      {/* Lead Story */}
      {leadArticle && (
        <article
          style={{ borderRadius: 'var(--gc-radius)' }}
          className="bg-white dark:bg-[#181B20] border border-[#E5E7EB] dark:border-[#2A2F37] overflow-hidden grid grid-cols-1 lg:grid-cols-12 items-stretch mb-6"
        >
          <div className="lg:col-span-6 bg-[#18181B] min-h-[220px] overflow-hidden">
            <ArticleCoverVisual variant={leadArticle.coverVariant} className="w-full h-full object-cover" />
          </div>

          <div className="lg:col-span-6 p-6 sm:p-8 flex flex-col justify-between gap-5">
            <div>
              <div className="flex items-center gap-2 text-xs text-[#64748B] dark:text-zinc-400 mb-2.5">
                <span className="font-semibold" style={{ color: 'var(--gc-accent)' }}>
                  {leadArticle.topic}
                </span>
                <span aria-hidden="true">·</span>
                <span>{leadArticle.publishedAt}</span>
                <span aria-hidden="true">·</span>
                <span>{leadArticle.readTime}</span>
              </div>

              <button
                type="button"
                onClick={() => onOpenArticle(leadArticle)}
                className="text-left font-display text-xl sm:text-2xl font-bold text-[#18181B] dark:text-white hover:text-[var(--gc-accent)] transition-colors text-balance mb-3"
              >
                {leadArticle.title}
              </button>

              <p className="text-sm text-[#475569] dark:text-zinc-300 leading-relaxed">{leadArticle.deck}</p>
            </div>

            <div className="pt-4 border-t border-[#F1F5F9] dark:border-[#242830] flex items-center justify-between gap-4">
              <div className="text-xs">
                <span className="font-semibold text-[#18181B] dark:text-white block">
                  {leadArticle.author.name}
                </span>
                <span className="text-[#64748B] dark:text-zinc-400">{leadArticle.author.role}</span>
              </div>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => onToggleBookmark(leadArticle.id)}
                  aria-label="Bookmark article"
                  style={{ borderRadius: 'var(--gc-radius)' }}
                  className="w-9 h-9 border border-[#CBD5E1] dark:border-[#333842] flex items-center justify-center text-[#64748B] dark:text-zinc-400 hover:text-[var(--gc-accent)]"
                >
                  <Bookmark
                    className="w-4 h-4"
                    style={
                      bookmarkedIds.includes(leadArticle.id)
                        ? { fill: 'var(--gc-accent)', color: 'var(--gc-accent)' }
                        : undefined
                    }
                  />
                </button>
                <button
                  type="button"
                  onClick={() => onOpenArticle(leadArticle)}
                  style={{ backgroundColor: 'var(--gc-accent)', borderRadius: 'var(--gc-radius)' }}
                  className="inline-flex items-center gap-2 px-4 py-2 hover:opacity-90 text-white text-xs font-semibold whitespace-nowrap shrink-0 transition-opacity"
                >
                  <span>Read Review</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          </div>
        </article>
      )}

      {/* Secondary Stories */}
      {secondaryArticles.length > 0 && (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
          {secondaryArticles.map((article) => {
            const saved = bookmarkedIds.includes(article.id);
            return (
              <article
                key={article.id}
                style={{ borderRadius: 'var(--gc-radius)' }}
                className="bg-white dark:bg-[#181B20] border border-[#E5E7EB] dark:border-[#2A2F37] overflow-hidden hover:border-[var(--gc-accent)] transition-colors flex flex-col"
              >
                <button
                  type="button"
                  onClick={() => onOpenArticle(article)}
                  className="aspect-[16/9] bg-[#18181B] overflow-hidden block w-full text-left"
                  aria-label={`Read ${article.title}`}
                >
                  <ArticleCoverVisual variant={article.coverVariant} className="w-full h-full object-cover" />
                </button>

                <div className="p-5 flex flex-col flex-1 justify-between gap-4">
                  <div>
                    <div className="flex items-center gap-1.5 text-xs text-[#64748B] dark:text-zinc-400 mb-2">
                      <span className="font-semibold" style={{ color: 'var(--gc-accent)' }}>
                        {article.topic}
                      </span>
                      <span aria-hidden="true">·</span>
                      <span>{article.readTime}</span>
                    </div>

                    <button
                      type="button"
                      onClick={() => onOpenArticle(article)}
                      className="text-left font-display text-base font-bold text-[#18181B] dark:text-white hover:text-[var(--gc-accent)] leading-snug mb-2"
                    >
                      {article.title}
                    </button>

                    <p className="text-xs text-[#475569] dark:text-zinc-300 leading-relaxed line-clamp-3">
                      {article.deck}
                    </p>
                  </div>

                  <div className="pt-3 border-t border-[#F1F5F9] dark:border-[#242830] flex items-center justify-between">
                    <span className="text-xs text-[#64748B] dark:text-zinc-400">{article.author.name}</span>
                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => onToggleBookmark(article.id)}
                        aria-label={saved ? 'Remove bookmark' : 'Bookmark story'}
                        className="p-1.5 text-[#64748B] dark:text-zinc-400 hover:text-[var(--gc-accent)]"
                      >
                        <Bookmark
                          className="w-4 h-4"
                          style={
                            saved
                              ? { fill: 'var(--gc-accent)', color: 'var(--gc-accent)' }
                              : undefined
                          }
                        />
                      </button>
                      <button
                        type="button"
                        onClick={() => onOpenArticle(article)}
                        style={{ color: 'var(--gc-accent)' }}
                        className="text-xs font-semibold hover:underline"
                      >
                        Read
                      </button>
                    </div>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      )}
    </section>
  );
};
