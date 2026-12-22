import { useMemo, useState } from 'react';
import { ExternalLink, Play, Search, X } from 'lucide-react';
import { buildSafeHref, parseVideoUrl } from '../lib/videoEmbed';
import type { VideoCategory, VideoReport } from '../types/tv';
import { MediaImage } from './MediaImage';
import { ShareBar } from './ShareBar';

const CATEGORIES: Array<'Todas' | VideoCategory> = [
  'Todas',
  'Política',
  'Sociedade',
  'Economia',
  'Desporto',
  'Cultura',
  'Educação',
  'Saúde',
];

interface VideosSectionProps {
  videos: VideoReport[];
  activeVideo: VideoReport | null;
  onSelectVideo: (video: VideoReport | null) => void;
}

export function VideosSection({ videos, activeVideo, onSelectVideo }: VideosSectionProps) {
  const [selectedCategory, setSelectedCategory] = useState<'Todas' | VideoCategory>('Todas');
  const [searchQuery, setSearchQuery] = useState('');

  const filtered = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return videos.filter((video) => {
      const catOk = selectedCategory === 'Todas' || video.category === selectedCategory;
      const queryOk =
        !q ||
        video.title.toLowerCase().includes(q) ||
        video.description.toLowerCase().includes(q) ||
        video.category.toLowerCase().includes(q);
      return catOk && queryOk;
    });
  }, [videos, selectedCategory, searchQuery]);

  const activeParsed = activeVideo ? parseVideoUrl(activeVideo.url, activeVideo.platform) : null;
  const shareBase = typeof window !== 'undefined' ? window.location.origin : '';

  return (
    <section id="reportagens" className="py-16 bg-white dark:bg-navy-900 border-b border-slate-200 dark:border-slate-800">
      <div className="max-w-7xl mx-auto px-4 sm:px-6">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-8">
          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-red-600 dark:text-red-400">
              Arquivo de Vídeo
            </p>
            <h2 className="font-display text-3xl sm:text-4xl font-bold text-navy-900 dark:text-white mt-1">
              Reportagens
            </h2>
          </div>

          <div className="relative w-full md:w-72">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" aria-hidden="true" />
            <input
              type="search"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Pesquisar reportagens..."
              aria-label="Pesquisar reportagens"
              className="w-full pl-9 pr-3 py-2 text-sm rounded border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-navy-950 text-slate-900 dark:text-slate-100 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-navy-900 dark:focus:ring-red-500"
            />
          </div>
        </div>

        {/* Filtros por categoria */}
        <div className="flex flex-wrap items-center gap-1.5 mb-8" role="tablist" aria-label="Filtrar reportagens por categoria">
          {CATEGORIES.map((category) => {
            const active = selectedCategory === category;
            return (
              <button
                key={category}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => setSelectedCategory(category)}
                className={`px-3.5 py-2 text-xs font-semibold rounded transition-colors whitespace-nowrap cursor-pointer ${
                  active
                    ? 'bg-navy-900 text-white dark:bg-red-600 dark:text-white'
                    : 'bg-slate-100 text-slate-700 hover:bg-slate-200 dark:bg-navy-950 dark:text-slate-300 dark:hover:bg-navy-800'
                }`}
              >
                {category}
              </button>
            );
          })}
        </div>

        {filtered.length === 0 ? (
          <div className="py-12 text-center border border-dashed border-slate-300 dark:border-slate-700 rounded-lg">
            <p className="text-sm text-slate-600 dark:text-slate-400">
              Nenhuma reportagem encontrada para os critérios seleccionados.
            </p>
            <button
              type="button"
              onClick={() => {
                setSelectedCategory('Todas');
                setSearchQuery('');
              }}
              className="mt-3 text-xs font-semibold text-red-600 dark:text-red-400 hover:underline cursor-pointer"
            >
              Limpar filtros
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-7">
            {filtered.map((video) => {
              const videoShareUrl = `${shareBase}/?video=${encodeURIComponent(video.id)}`;
              return (
                <article
                  key={video.id}
                  className="flex flex-col border-b border-slate-200 dark:border-slate-800 pb-5 group"
                >
                  <button
                    type="button"
                    onClick={() => onSelectVideo(video)}
                    className="relative aspect-[16/10] w-full rounded-lg overflow-hidden bg-navy-950 text-left cursor-pointer"
                    aria-label={`Assistir: ${video.title}`}
                  >
                    <MediaImage
                      src={video.thumbnailUrl}
                      alt={video.title}
                      className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-[1.03]"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-black/65 via-transparent to-transparent" />
                    <span className="absolute inset-0 flex items-center justify-center">
                      <span className="w-12 h-12 rounded-full bg-red-600/95 text-white flex items-center justify-center shadow transition-transform group-hover:scale-105">
                        <Play className="w-5 h-5 fill-current ml-0.5" aria-hidden="true" />
                      </span>
                    </span>
                    <span className="absolute bottom-2.5 right-2.5 px-2 py-0.5 rounded bg-black/80 text-white text-xs font-mono tabular-nums">
                      {video.duration}
                    </span>
                  </button>

                  <div className="mt-3 flex items-center gap-2 text-xs text-slate-500 dark:text-slate-400">
                    <span className="font-semibold text-red-600 dark:text-red-400">{video.category}</span>
                    <span aria-hidden="true">·</span>
                    <time dateTime={video.date}>{video.date}</time>
                    <span aria-hidden="true">·</span>
                    <span>{video.platform === 'youtube' ? 'YouTube' : 'Facebook'}</span>
                    {video.isSample && (
                      <>
                        <span aria-hidden="true">·</span>
                        <span className="italic">Exemplo</span>
                      </>
                    )}
                  </div>

                  <h3 className="mt-1.5 text-lg font-bold text-navy-900 dark:text-white leading-snug">
                    <button
                      type="button"
                      onClick={() => onSelectVideo(video)}
                      className="text-left hover:text-red-600 dark:hover:text-red-400 transition-colors cursor-pointer"
                    >
                      {video.title}
                    </button>
                  </h3>

                  <p className="mt-1.5 text-sm text-slate-600 dark:text-slate-300 line-clamp-2 flex-1">
                    {video.description}
                  </p>

                  <div className="mt-4 pt-3 border-t border-slate-100 dark:border-slate-800">
                    <ShareBar title={video.title} url={videoShareUrl} compact />
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </div>

      {/* Modal de Reprodução de Reportagem */}
      {activeVideo && (
        <div
          className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
          aria-label={activeVideo.title}
          onClick={() => onSelectVideo(null)}
        >
          <div
            className="w-full max-w-4xl bg-white dark:bg-navy-900 rounded-lg overflow-hidden shadow-2xl border border-slate-200 dark:border-slate-700"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between gap-4 px-5 py-3.5 border-b border-slate-200 dark:border-slate-800">
              <div className="text-xs text-slate-500 dark:text-slate-400 flex items-center gap-2 min-w-0">
                <span className="font-semibold text-red-600 dark:text-red-400">{activeVideo.category}</span>
                <span aria-hidden="true">·</span>
                <span>{activeVideo.date}</span>
                <span aria-hidden="true">·</span>
                <span className="font-mono tabular-nums">{activeVideo.views} visualizações</span>
              </div>
              <button
                type="button"
                onClick={() => onSelectVideo(null)}
                className="w-8 h-8 rounded flex items-center justify-center text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"
                aria-label="Fechar leitor"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="aspect-video w-full bg-black">
              {activeParsed ? (
                <iframe
                  src={activeParsed.embedUrl}
                  title={activeVideo.title}
                  className="w-full h-full border-0"
                  allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
                  allowFullScreen
                  referrerPolicy="strict-origin-when-cross-origin"
                />
              ) : (
                <div className="w-full h-full flex items-center justify-center text-white text-sm p-6 text-center">
                  Ligação de vídeo indisponível. Abra directamente na plataforma externa.
                </div>
              )}
            </div>

            <div className="p-5 sm:p-6 space-y-4">
              <div>
                <h3 className="font-display text-2xl font-bold text-navy-900 dark:text-white">
                  {activeVideo.title}
                </h3>
                <p className="mt-2 text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
                  {activeVideo.description}
                </p>
              </div>
              <div className="pt-4 border-t border-slate-200 dark:border-slate-800 flex flex-wrap items-center justify-between gap-4">
                <ShareBar
                  title={activeVideo.title}
                  url={`${shareBase}/?video=${encodeURIComponent(activeVideo.id)}`}
                />
                <a
                  href={buildSafeHref(activeVideo.url)}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 text-xs font-semibold text-navy-900 dark:text-white hover:underline whitespace-nowrap"
                >
                  <span>Abrir no {activeVideo.platform === 'youtube' ? 'YouTube' : 'Facebook'}</span>
                  <ExternalLink className="w-3.5 h-3.5" aria-hidden="true" />
                </a>
              </div>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
