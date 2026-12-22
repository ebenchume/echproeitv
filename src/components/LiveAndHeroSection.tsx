import { useState } from 'react';
import { CalendarClock, ExternalLink, Play, Radio, SignalLow, Tv } from 'lucide-react';
import { useDataSaver } from '../context/DataSaverContext';
import { buildSafeHref, getStaticEmbedUrl } from '../lib/videoEmbed';
import type { LiveState, VideoPlatform, VideoReport } from '../types/tv';
import { MediaImage } from './MediaImage';
import { PWAInstallButton } from './PWAInstallButton';
import { ShareBar } from './ShareBar';

interface LiveAndHeroSectionProps {
  live: LiveState;
  featuredVideo: VideoReport | null;
  onPlayVideo: (video: VideoReport) => void;
  totalVisits: number;
}

export function LiveAndHeroSection({
  live,
  featuredVideo,
  onPlayVideo,
  totalVisits,
}: LiveAndHeroSectionProps) {
  const [selectedPlatform, setSelectedPlatform] = useState<VideoPlatform>(live.activePlatform);
  const [heroPlayerLoaded, setHeroPlayerLoaded] = useState(false);
  const [liveIframeAllowed, setLiveIframeAllowed] = useState(false);
  const { dataSaver } = useDataSaver();

  const activeLiveUrl = selectedPlatform === 'youtube' ? live.youtubeUrl : live.facebookUrl;
  const liveEmbedUrl = live.isLive ? getStaticEmbedUrl(activeLiveUrl, selectedPlatform) : null;
  const heroEmbedUrl =
    live.isLive && liveEmbedUrl
      ? liveEmbedUrl
      : featuredVideo
      ? getStaticEmbedUrl(featuredVideo.url, featuredVideo.platform)
      : null;

  const shareBase = typeof window !== 'undefined' ? window.location.origin : '';
  const heroShareUrl =
    !live.isLive && featuredVideo
      ? `${shareBase}/?video=${encodeURIComponent(featuredVideo.id)}`
      : `${shareBase}/#em-directo`;

  return (
    <>
      {/* 1. DESTAQUE INICIAL */}
      <section id="inicio" className="bg-navy-900 text-white border-b border-navy-800">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-8 lg:py-12">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-stretch">
            {/* Leitor principal 16:9 */}
            <div className="lg:col-span-8 flex flex-col">
              <div className="relative aspect-video w-full rounded-lg overflow-hidden bg-navy-950 border border-white/10">
                {heroPlayerLoaded && heroEmbedUrl ? (
                  <iframe
                    src={`${heroEmbedUrl}${heroEmbedUrl.includes('?') ? '&' : '?'}autoplay=1`}
                    title={live.isLive ? live.title : featuredVideo?.title || 'echpro ei tv'}
                    className="w-full h-full border-0"
                    allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
                    allowFullScreen
                    referrerPolicy="strict-origin-when-cross-origin"
                  />
                ) : (
                  <button
                    type="button"
                    onClick={() => {
                      if (heroEmbedUrl) {
                        setHeroPlayerLoaded(true);
                      } else if (featuredVideo) {
                        onPlayVideo(featuredVideo);
                      }
                    }}
                    className="group relative w-full h-full block text-left cursor-pointer"
                    aria-label={live.isLive ? 'Assistir à transmissão em directo' : 'Reproduzir reportagem em destaque'}
                  >
                    <MediaImage
                      src={
                        live.isLive
                          ? '/src/assets/images/hero_broadcast_studio_1797946882957.jpg'
                          : featuredVideo?.thumbnailUrl || '/src/assets/images/hero_broadcast_studio_1797946882957.jpg'
                      }
                      alt={live.isLive ? live.title : featuredVideo?.title || 'Estúdio echpro ei tv'}
                      className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-[1.02]"
                      loading="eager"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-navy-950/90 via-navy-950/35 to-transparent" />
                    <div className="absolute inset-0 flex items-center justify-center">
                      <span className="inline-flex items-center justify-center w-16 h-16 sm:w-20 sm:h-20 rounded-full bg-red-600 text-white shadow-lg transition-transform duration-200 group-hover:scale-105">
                        <Play className="w-7 h-7 sm:w-8 sm:h-8 fill-current ml-1" aria-hidden="true" />
                      </span>
                    </div>
                    <div className="absolute bottom-0 inset-x-0 p-4 sm:p-6">
                      <div className="flex items-center gap-2 text-xs text-slate-200 mb-1.5">
                        {live.isLive ? (
                          <span className="inline-flex items-center gap-1.5 font-bold text-red-400">
                            <Radio className="w-3.5 h-3.5 animate-live-dot" aria-hidden="true" />
                            EM DIRECTO
                          </span>
                        ) : (
                          <span className="font-semibold text-red-400">Destaque da semana</span>
                        )}
                        <span aria-hidden="true">·</span>
                        <span>
                          {live.isLive
                            ? selectedPlatform === 'youtube'
                              ? 'YouTube Live'
                              : 'Facebook Live'
                            : `${featuredVideo?.category || 'Sociedade'} · ${featuredVideo?.duration || '08:42'}`}
                        </span>
                      </div>
                      <h1 className="font-display text-2xl sm:text-4xl font-bold leading-tight text-white [text-wrap:balance]">
                        {live.isLive
                          ? live.title
                          : featuredVideo?.title || 'echpro ei tv — A voz digital da Maxixe'}
                      </h1>
                    </div>
                  </button>
                )}
              </div>
              <div className="mt-3 flex flex-wrap items-center justify-between gap-3 text-xs text-slate-300">
                <span>
                  Maxixe, Província de Inhambane · Clique para reproduzir (carregamento rápido para redes móveis)
                </span>
                <span className="font-mono tabular-nums text-slate-400">
                  {totalVisits.toLocaleString('pt-MZ')} visitas
                </span>
              </div>
            </div>

            {/* Coluna editorial lateral */}
            <div className="lg:col-span-4 flex flex-col justify-between bg-navy-800/70 border border-white/10 rounded-lg p-6">
              <div>
                <p className="text-xs font-semibold tracking-wider text-red-400 uppercase mb-2">
                  {live.isLive ? 'Transmissão em Curso' : 'Sinal Digital Local'}
                </p>
                <h2 className="font-display text-2xl sm:text-3xl font-bold leading-tight text-white [text-wrap:balance]">
                  {live.isLive
                    ? live.title
                    : 'Informação rigorosa e próxima das comunidades de Inhambane.'}
                </h2>
                <p className="mt-3 text-sm text-slate-200 leading-relaxed">
                  {live.isLive
                    ? live.description
                    : featuredVideo?.description ||
                      'Assista a directos, reportagens em vídeo e notícias locais feitas a partir da cidade da Maxixe.'}
                </p>

                <div className="mt-6 pt-5 border-t border-white/10 space-y-2.5 text-sm">
                  <div className="flex items-start gap-2.5">
                    <CalendarClock className="w-4 h-4 text-red-400 shrink-0 mt-0.5" aria-hidden="true" />
                    <div>
                      <p className="text-xs text-slate-300">Próximo programa</p>
                      <p className="font-semibold text-white">{live.nextProgramTitle}</p>
                      <p className="text-xs text-slate-300 font-mono tabular-nums">
                        {live.nextProgramTime} · {live.nextProgramHost}
                      </p>
                    </div>
                  </div>
                </div>
              </div>

              <div className="mt-6 pt-5 border-t border-white/10 flex flex-col gap-3">
                <a
                  href="#em-directo"
                  className="w-full py-2.5 px-4 rounded bg-red-600 hover:bg-red-700 text-white text-sm font-semibold text-center transition-colors"
                >
                  {live.isLive ? 'Abrir sala Em Directo' : 'Ver emissão e próximo programa'}
                </a>
                <a
                  href="#reportagens"
                  className="w-full py-2.5 px-4 rounded border border-white/20 hover:bg-white/10 text-white text-sm font-medium text-center transition-colors"
                >
                  Explorar reportagens
                </a>
                <div className="flex items-center justify-between gap-2 pt-2">
                  <ShareBar
                    title={live.isLive ? live.title : featuredVideo?.title || 'echpro ei tv'}
                    url={heroShareUrl}
                    compact
                  />
                  <PWAInstallButton compact inverted />
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 2. SECÇÃO EM DIRECTO */}
      <section id="em-directo" className="py-14 bg-slate-50 dark:bg-navy-950 border-b border-slate-200 dark:border-slate-800">
        <div className="max-w-7xl mx-auto px-4 sm:px-6">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-6">
            <div>
              <p className="text-xs font-semibold uppercase tracking-wider text-red-600 dark:text-red-400">
                Emissão em Tempo Real
              </p>
              <h2 className="font-display text-3xl sm:text-4xl font-bold text-navy-900 dark:text-white mt-1">
                Em Directo
              </h2>
            </div>

            {/* Separadores de plataforma */}
            <div className="inline-flex items-center gap-1 p-1 bg-slate-200/70 dark:bg-navy-900 rounded-lg self-start">
              <button
                type="button"
                onClick={() => setSelectedPlatform('youtube')}
                className={`px-4 py-2 text-xs font-semibold rounded-md transition-colors whitespace-nowrap cursor-pointer ${
                  selectedPlatform === 'youtube'
                    ? 'bg-white dark:bg-navy-800 text-navy-900 dark:text-white shadow-sm'
                    : 'text-slate-600 dark:text-slate-300 hover:text-navy-900 dark:hover:text-white'
                }`}
              >
                YouTube Live
              </button>
              <button
                type="button"
                onClick={() => setSelectedPlatform('facebook')}
                className={`px-4 py-2 text-xs font-semibold rounded-md transition-colors whitespace-nowrap cursor-pointer ${
                  selectedPlatform === 'facebook'
                    ? 'bg-white dark:bg-navy-800 text-navy-900 dark:text-white shadow-sm'
                    : 'text-slate-600 dark:text-slate-300 hover:text-navy-900 dark:hover:text-white'
                }`}
              >
                Facebook Live
              </button>
            </div>
          </div>

          <div className="rounded-lg overflow-hidden border border-slate-200 dark:border-slate-800 bg-white dark:bg-navy-900">
            {live.isLive && liveEmbedUrl ? (
              dataSaver && !liveIframeAllowed ? (
                <div className="py-16 px-6 text-center bg-navy-900 text-white">
                  <SignalLow className="w-9 h-9 mx-auto text-emerald-400 mb-3" aria-hidden="true" />
                  <h3 className="font-display text-2xl font-bold">
                    Poupança de dados activa
                  </h3>
                  <p className="mt-2 text-sm text-slate-300 max-w-md mx-auto">
                    A emissão em directo está pausada para poupar os seus dados móveis. Toque abaixo quando quiser assistir.
                  </p>
                  <button
                    type="button"
                    onClick={() => setLiveIframeAllowed(true)}
                    className="mt-5 inline-flex items-center gap-2 px-5 py-2.5 rounded bg-red-600 hover:bg-red-700 text-white text-xs font-bold uppercase tracking-wide cursor-pointer"
                  >
                    <Play className="w-4 h-4 fill-current" />
                    <span>Carregar emissão agora</span>
                  </button>
                </div>
              ) : (
                <div className="aspect-video w-full bg-black">
                  <iframe
                    src={liveEmbedUrl}
                    title={`Transmissão em directo (${selectedPlatform}) — echpro ei tv`}
                    className="w-full h-full border-0"
                    allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
                    allowFullScreen
                    referrerPolicy="strict-origin-when-cross-origin"
                  />
                </div>
              )
            ) : (
              <div className="py-16 px-6 text-center bg-navy-900/5 dark:bg-navy-950/60">
                <div className="inline-flex items-center justify-center w-14 h-14 rounded-full bg-navy-900 text-white dark:bg-navy-800 mb-4">
                  <Tv className="w-7 h-7" aria-hidden="true" />
                </div>
                <h3 className="font-display text-2xl sm:text-3xl font-bold text-navy-900 dark:text-white">
                  Sem transmissão neste momento
                </h3>
                <p className="mt-2 text-sm text-slate-600 dark:text-slate-300 max-w-xl mx-auto">
                  Acompanhe o nosso próximo programa ou explore as reportagens mais recentes gravadas em Maxixe e Inhambane.
                </p>
                <div className="mt-6 inline-block text-left bg-white dark:bg-navy-900 border border-slate-200 dark:border-slate-700 rounded-lg px-6 py-4">
                  <p className="text-xs font-semibold uppercase tracking-wider text-red-600 dark:text-red-400">
                    Próximo programa
                  </p>
                  <p className="text-lg font-bold text-navy-900 dark:text-white mt-0.5">
                    {live.nextProgramTitle}
                  </p>
                  <p className="text-sm text-slate-600 dark:text-slate-300 font-mono tabular-nums mt-1">
                    {live.nextProgramTime} · {live.nextProgramHost}
                  </p>
                </div>
              </div>
            )}

            <div className="p-4 sm:p-5 flex flex-wrap items-center justify-between gap-4 border-t border-slate-200 dark:border-slate-800">
              <div className="flex items-center gap-2 text-xs text-slate-600 dark:text-slate-300">
                <Radio
                  className={`w-4 h-4 ${live.isLive ? 'text-red-600 animate-live-dot' : 'text-slate-400'}`}
                  aria-hidden="true"
                />
                <span className="font-semibold text-navy-900 dark:text-white">
                  {live.isLive ? 'Emissão em directo activa' : 'Fora do ar de momento'}
                </span>
                <span aria-hidden="true">·</span>
                <span>Plataforma seleccionada: {selectedPlatform === 'youtube' ? 'YouTube' : 'Facebook'}</span>
              </div>

              <div className="flex flex-wrap items-center gap-2.5">
                <a
                  href={buildSafeHref(live.youtubeUrl || 'https://www.youtube.com')}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 px-4 py-2 rounded text-xs font-semibold bg-red-600 text-white hover:bg-red-700 transition-colors whitespace-nowrap"
                >
                  <span>Ver no YouTube</span>
                  <ExternalLink className="w-3.5 h-3.5" aria-hidden="true" />
                </a>
                <a
                  href={buildSafeHref(live.facebookUrl || 'https://www.facebook.com')}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 px-4 py-2 rounded text-xs font-semibold bg-navy-900 text-white hover:bg-navy-800 dark:bg-white dark:text-navy-900 dark:hover:bg-slate-200 transition-colors whitespace-nowrap"
                >
                  <span>Ver no Facebook</span>
                  <ExternalLink className="w-3.5 h-3.5" aria-hidden="true" />
                </a>
              </div>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
