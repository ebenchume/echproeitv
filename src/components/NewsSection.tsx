import { useMemo } from 'react';
import { ArrowRight, X } from 'lucide-react';
import { useDataSaver } from '../context/DataSaverContext';
import type { NewsArticle } from '../types/tv';
import { MediaImage } from './MediaImage';
import { ShareBar } from './ShareBar';

interface NewsSectionProps {
  news: NewsArticle[];
  activeArticle: NewsArticle | null;
  onSelectArticle: (article: NewsArticle | null) => void;
}

export function NewsSection({ news, activeArticle, onSelectArticle }: NewsSectionProps) {
  const { dataSaver } = useDataSaver();
  const breakingItems = useMemo(() => {
    const marked = news.filter((item) => item.breaking);
    return marked.length > 0 ? marked : news.slice(0, 3);
  }, [news]);

  const leadStory = news[0] || null;
  const secondaryStories = news.slice(1, 5);
  const shareBase = typeof window !== 'undefined' ? window.location.origin : '';

  return (
    <section id="noticias" className="bg-slate-50 dark:bg-navy-950 border-b border-slate-200 dark:border-slate-800">
      {/* Barra de Última Hora em movimento */}
      {breakingItems.length > 0 && (
        <div className="bg-navy-900 dark:bg-black text-white border-y border-navy-800 dark:border-slate-800 overflow-hidden">
          <div className="max-w-7xl mx-auto flex items-stretch">
            <div className="bg-red-600 px-3 sm:px-5 py-2.5 text-xs font-extrabold uppercase tracking-wider whitespace-nowrap shrink-0 flex items-center">
              Última Hora
            </div>
            <div className="overflow-hidden flex-1 py-2.5 relative">
              <div
                className={
                  dataSaver
                    ? 'flex items-center gap-6 px-4 overflow-x-auto'
                    : 'animate-ticker flex items-center gap-10 px-4'
                }
              >
                {[...breakingItems, ...breakingItems].map((item, idx) => (
                  <button
                    key={`${item.id}-${idx}`}
                    type="button"
                    onClick={() => onSelectArticle(item)}
                    className="text-xs sm:text-sm font-medium text-slate-100 hover:text-red-300 whitespace-nowrap shrink-0 cursor-pointer flex items-center gap-3"
                  >
                    <span>{item.title}</span>
                    <span className="text-red-400" aria-hidden="true">•</span>
                  </button>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}

      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-16">
        <div className="mb-8">
          <p className="text-xs font-semibold uppercase tracking-wider text-red-600 dark:text-red-400">
            Actualidade Local
          </p>
          <h2 className="font-display text-3xl sm:text-4xl font-bold text-navy-900 dark:text-white mt-1">
            Notícias
          </h2>
        </div>

        {news.length === 0 ? (
          <p className="text-sm text-slate-600 dark:text-slate-400">Sem notícias publicadas neste momento.</p>
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
            {/* Notícia principal */}
            {leadStory && (
              <article className="lg:col-span-7 flex flex-col">
                <button
                  type="button"
                  onClick={() => onSelectArticle(leadStory)}
                  className="aspect-[16/10] w-full rounded-lg overflow-hidden bg-navy-950 block cursor-pointer group"
                >
                  <MediaImage
                    src={leadStory.imageUrl}
                    alt={leadStory.title}
                    className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-[1.02]"
                  />
                </button>
                <div className="mt-4 flex flex-wrap items-center gap-2 text-xs text-slate-500 dark:text-slate-400">
                  <span className="font-semibold text-red-600 dark:text-red-400">{leadStory.category}</span>
                  <span aria-hidden="true">·</span>
                  <time dateTime={leadStory.date}>{leadStory.date}</time>
                  <span aria-hidden="true">·</span>
                  <span>{leadStory.readTime} de leitura</span>
                  {leadStory.isSample && (
                    <>
                      <span aria-hidden="true">·</span>
                      <span className="italic">Conteúdo de exemplo</span>
                    </>
                  )}
                </div>
                <h3 className="mt-2 font-display text-3xl sm:text-4xl font-bold text-navy-900 dark:text-white leading-tight [text-wrap:balance]">
                  <button
                    type="button"
                    onClick={() => onSelectArticle(leadStory)}
                    className="text-left hover:text-red-600 dark:hover:text-red-400 transition-colors cursor-pointer"
                  >
                    {leadStory.title}
                  </button>
                </h3>
                <p className="mt-3 text-base text-slate-600 dark:text-slate-300 leading-relaxed max-w-2xl">
                  {leadStory.summary}
                </p>
                <div className="mt-4 flex flex-wrap items-center justify-between gap-4 pt-4 border-t border-slate-200 dark:border-slate-800">
                  <button
                    type="button"
                    onClick={() => onSelectArticle(leadStory)}
                    className="inline-flex items-center gap-1.5 text-sm font-semibold text-navy-900 dark:text-white hover:text-red-600 dark:hover:text-red-400 cursor-pointer"
                  >
                    <span>Ler artigo completo</span>
                    <ArrowRight className="w-4 h-4" aria-hidden="true" />
                  </button>
                  <ShareBar
                    title={leadStory.title}
                    url={`${shareBase}/?noticia=${encodeURIComponent(leadStory.id)}`}
                    compact
                  />
                </div>
              </article>
            )}

            {/* Lista de notícias secundárias */}
            <div className="lg:col-span-5 divide-y divide-slate-200 dark:divide-slate-800 border-t border-slate-200 dark:border-slate-800 lg:border-t-0">
              {secondaryStories.map((article) => (
                <article key={article.id} className="py-5 first:pt-5 lg:first:pt-0 flex gap-4">
                  <button
                    type="button"
                    onClick={() => onSelectArticle(article)}
                    className="w-28 sm:w-32 aspect-[4/3] rounded overflow-hidden shrink-0 bg-navy-950 cursor-pointer"
                    aria-label={article.title}
                  >
                    <MediaImage
                      src={article.imageUrl}
                      alt={article.title}
                      className="w-full h-full object-cover hover:scale-105 transition-transform duration-300"
                    />
                  </button>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-1.5 text-xs text-slate-500 dark:text-slate-400">
                      <span className="font-semibold text-red-600 dark:text-red-400">{article.category}</span>
                      <span aria-hidden="true">·</span>
                      <time dateTime={article.date}>{article.date}</time>
                    </div>
                    <h4 className="mt-1 text-base font-bold text-navy-900 dark:text-white leading-snug">
                      <button
                        type="button"
                        onClick={() => onSelectArticle(article)}
                        className="text-left hover:text-red-600 dark:hover:text-red-400 transition-colors cursor-pointer"
                      >
                        {article.title}
                      </button>
                    </h4>
                    <p className="mt-1 text-xs text-slate-600 dark:text-slate-300 line-clamp-2">
                      {article.summary}
                    </p>
                  </div>
                </article>
              ))}
            </div>
          </div>
        )}
      </div>

      {/* Modal de leitura completa da notícia */}
      {activeArticle && (
        <div
          className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
          aria-label={activeArticle.title}
          onClick={() => onSelectArticle(null)}
        >
          <article
            className="w-full max-w-3xl max-h-[90vh] overflow-y-auto bg-white dark:bg-navy-900 rounded-lg border border-slate-200 dark:border-slate-700 shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="sticky top-0 z-10 bg-white/95 dark:bg-navy-900/95 backdrop-blur px-5 py-3.5 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between gap-4">
              <div className="text-xs text-slate-500 dark:text-slate-400 flex items-center gap-2">
                <span className="font-semibold text-red-600 dark:text-red-400">{activeArticle.category}</span>
                <span aria-hidden="true">·</span>
                <time dateTime={activeArticle.date}>{activeArticle.date}</time>
                <span aria-hidden="true">·</span>
                <span>{activeArticle.author}</span>
              </div>
              <button
                type="button"
                onClick={() => onSelectArticle(null)}
                className="w-8 h-8 rounded flex items-center justify-center text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"
                aria-label="Fechar artigo"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="aspect-[16/9] w-full bg-navy-950">
              <MediaImage src={activeArticle.imageUrl} alt={activeArticle.title} className="w-full h-full object-cover" />
            </div>

            <div className="p-6 sm:p-8">
              <h3 className="font-display text-3xl sm:text-4xl font-bold text-navy-900 dark:text-white leading-tight [text-wrap:balance]">
                {activeArticle.title}
              </h3>
              <p className="mt-3 text-base font-medium text-slate-700 dark:text-slate-200 leading-relaxed">
                {activeArticle.summary}
              </p>

              <div className="mt-6 space-y-4 text-sm sm:text-base text-slate-700 dark:text-slate-300 leading-relaxed max-w-prose">
                {activeArticle.content.split(/\n\s*\n/).map((paragraph, index) => (
                  <p key={index}>{paragraph}</p>
                ))}
              </div>

              <div className="mt-8 pt-5 border-t border-slate-200 dark:border-slate-800">
                <ShareBar
                  title={activeArticle.title}
                  url={`${shareBase}/?noticia=${encodeURIComponent(activeArticle.id)}`}
                />
              </div>
            </div>
          </article>
        </div>
      )}
    </section>
  );
}
