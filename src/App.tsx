import { useCallback, useEffect, useMemo, useState } from 'react';
import { AboutContactFooter } from './components/AboutContactFooter';
import { AdminPanel } from './components/AdminPanel';
import { AdsAndParticipationSection } from './components/AdsAndParticipationSection';
import { Header } from './components/Header';
import { LiveAndHeroSection } from './components/LiveAndHeroSection';
import { NewsSection } from './components/NewsSection';
import { OfflineIndicator } from './components/OfflineIndicator';
import { ScheduleSection } from './components/ScheduleSection';
import { VideosSection } from './components/VideosSection';
import { DataSaverProvider } from './context/DataSaverContext';
import type { NewsArticle, PublicSiteData, VideoReport } from './types/tv';

const EMPTY_SITE: PublicSiteData = {
  live: {
    isLive: false,
    activePlatform: 'youtube',
    youtubeUrl: '',
    facebookUrl: '',
    title: 'echpro ei tv',
    description: '',
    nextProgramTitle: 'Telejornal da Noite',
    nextProgramTime: '19:30 (CAT)',
    nextProgramHost: 'Redacção echpro ei tv',
    updatedAt: '',
  },
  videos: [],
  news: [],
  schedule: [],
  ads: [],
  stats: { totalVisits: 0 },
};

export default function App() {
  const [siteData, setSiteData] = useState<PublicSiteData>(EMPTY_SITE);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [adminOpen, setAdminOpen] = useState(false);

  const [activeVideo, setActiveVideo] = useState<VideoReport | null>(null);
  const [activeArticle, setActiveArticle] = useState<NewsArticle | null>(null);

  const [darkMode, setDarkMode] = useState<boolean>(() => {
    try {
      const saved = localStorage.getItem('echpro-theme');
      if (saved === 'dark') return true;
      if (saved === 'light') return false;
      return false;
    } catch {
      return false;
    }
  });

  useEffect(() => {
    const root = document.documentElement;
    if (darkMode) {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
    try {
      localStorage.setItem('echpro-theme', darkMode ? 'dark' : 'light');
    } catch {
      // Ignorar se localStorage estiver bloqueado
    }
  }, [darkMode]);

  const fetchSiteData = useCallback(async () => {
    try {
      const res = await fetch('/api/public/data');
      if (!res.ok) throw new Error('Falha ao carregar dados da echpro ei tv.');
      const data = (await res.json()) as PublicSiteData;
      setSiteData(data);
      setLoadError(null);
      return data;
    } catch {
      setLoadError('Não foi possível ligar ao servidor. Tente recarregar a página.');
      return null;
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    let cancelled = false;
    void fetchSiteData().then((data) => {
      if (cancelled || !data) return;
      const params = new URLSearchParams(window.location.search);
      if (params.get('admin') === '1') {
        setAdminOpen(true);
      }
      const videoParam = params.get('video');
      if (videoParam) {
        const foundVideo = data.videos.find((v) => v.id === videoParam);
        if (foundVideo) setActiveVideo(foundVideo);
      }
      const newsParam = params.get('noticia');
      if (newsParam) {
        const foundNews = data.news.find((n) => n.id === newsParam);
        if (foundNews) setActiveArticle(foundNews);
      }
    });

    // Registar visita única por sessão
    if (!sessionStorage.getItem('echpro-visited')) {
      sessionStorage.setItem('echpro-visited', '1');
      void fetch('/api/public/visit', { method: 'POST' })
        .then((r) => r.json())
        .then((payload: { totalVisits?: number }) => {
          if (typeof payload.totalVisits === 'number') {
            setSiteData((prev) => ({
              ...prev,
              stats: { totalVisits: payload.totalVisits as number },
            }));
          }
        })
        .catch(() => undefined);
    }

    return () => {
      cancelled = true;
    };
  }, [fetchSiteData]);

  const featuredVideo = useMemo(() => {
    return siteData.videos.find((v) => v.featured) || siteData.videos[0] || null;
  }, [siteData.videos]);

  function handleSelectVideo(video: VideoReport | null) {
    setActiveVideo(video);
    const url = new URL(window.location.href);
    if (video) {
      url.searchParams.set('video', video.id);
      url.searchParams.delete('noticia');
      void fetch(`/api/public/videos/${encodeURIComponent(video.id)}/view`, { method: 'POST' })
        .then((r) => r.json())
        .then((payload: { views?: number }) => {
          if (typeof payload.views === 'number') {
            setSiteData((prev) => ({
              ...prev,
              videos: prev.videos.map((item) =>
                item.id === video.id ? { ...item, views: payload.views as number } : item
              ),
            }));
          }
        })
        .catch(() => undefined);
    } else {
      url.searchParams.delete('video');
    }
    window.history.replaceState({}, '', url.toString());
  }

  function handleSelectArticle(article: NewsArticle | null) {
    setActiveArticle(article);
    const url = new URL(window.location.href);
    if (article) {
      url.searchParams.set('noticia', article.id);
      url.searchParams.delete('video');
    } else {
      url.searchParams.delete('noticia');
    }
    window.history.replaceState({}, '', url.toString());
  }

  if (adminOpen) {
    return (
      <AdminPanel
        onBackToSite={() => {
          setAdminOpen(false);
          const url = new URL(window.location.href);
          url.searchParams.delete('admin');
          window.history.replaceState({}, '', url.toString());
        }}
        onDataChanged={() => void fetchSiteData()}
      />
    );
  }

  return (
    <DataSaverProvider>
      <div className="min-h-screen bg-white dark:bg-navy-950 text-slate-900 dark:text-slate-100">
        <Header
          isLive={siteData.live.isLive}
          darkMode={darkMode}
          onToggleDark={() => setDarkMode((prev) => !prev)}
          onOpenAdmin={() => setAdminOpen(true)}
          onNavigateHome={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
        />

        {loadError && (
          <div className="bg-red-50 dark:bg-red-950/60 border-b border-red-200 dark:border-red-900 px-4 py-3 text-center text-sm text-red-900 dark:text-red-200">
            {loadError}
          </div>
        )}

        <main>
          {loading ? (
            <div className="max-w-7xl mx-auto px-4 sm:px-6 py-20 text-center text-sm text-slate-500 dark:text-slate-400">
              A carregar a emissão da echpro ei tv...
            </div>
          ) : (
            <>
              <LiveAndHeroSection
                live={siteData.live}
                featuredVideo={featuredVideo}
                onPlayVideo={handleSelectVideo}
                totalVisits={siteData.stats.totalVisits}
              />

              <VideosSection
                videos={siteData.videos}
                activeVideo={activeVideo}
                onSelectVideo={handleSelectVideo}
              />

              <NewsSection
                news={siteData.news}
                activeArticle={activeArticle}
                onSelectArticle={handleSelectArticle}
              />

              <ScheduleSection schedule={siteData.schedule} />

              <AdsAndParticipationSection ads={siteData.ads} />

              <AboutContactFooter onOpenAdmin={() => setAdminOpen(true)} />
            </>
          )}
        </main>

        <OfflineIndicator />
      </div>
    </DataSaverProvider>
  );
}
