import { useEffect, useState, type FormEvent } from 'react';
import {
  ArrowLeft,
  BarChart3,
  CalendarDays,
  FileText,
  Lock,
  LogOut,
  Megaphone,
  MessageSquare,
  Plus,
  Radio,
  Rocket,
  Trash2,
  Video,
} from 'lucide-react';
import type {
  AdminAuthStatus,
  AdSlot,
  LiveState,
  MessageStatus,
  NewsArticle,
  PublicMessage,
  ScheduleItem,
  VideoCategory,
  VideoPlatform,
  VideoReport,
  VisitStats,
} from '../types/tv';
import { BrandLogo } from './BrandLogo';
import { AdminAdsTab, AdminDeployGuideTab, AdminMessagesTab, AdminScheduleTab } from './AdminSecondaryTabs';

type AdminTab =
  | 'stats'
  | 'live'
  | 'videos'
  | 'news'
  | 'schedule'
  | 'ads'
  | 'messages'
  | 'deploy';

const CATEGORIES: VideoCategory[] = [
  'Política',
  'Sociedade',
  'Economia',
  'Desporto',
  'Cultura',
  'Educação',
  'Saúde',
];

interface AdminOverviewData {
  live: LiveState;
  videos: VideoReport[];
  news: NewsArticle[];
  schedule: ScheduleItem[];
  ads: AdSlot[];
  messages: PublicMessage[];
  stats: VisitStats;
}

interface AdminPanelProps {
  onBackToSite: () => void;
  onDataChanged: () => void;
}

export function AdminPanel({ onBackToSite, onDataChanged }: AdminPanelProps) {
  const [token, setToken] = useState<string | null>(null);
  const [authStatus, setAuthStatus] = useState<AdminAuthStatus | null>(null);
  const [loginEmail, setLoginEmail] = useState('');
  const [loginPassword, setLoginPassword] = useState('');
  const [authError, setAuthError] = useState<string | null>(null);
  const [authBusy, setAuthBusy] = useState(false);

  const [tab, setTab] = useState<AdminTab>('stats');
  const [overview, setOverview] = useState<AdminOverviewData | null>(null);
  const [toast, setToast] = useState<string | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  // Estado formulário Em Directo
  const [liveForm, setLiveForm] = useState<LiveState | null>(null);

  // Estado formulário Vídeo
  const [editingVideoId, setEditingVideoId] = useState<string | null>(null);
  const [videoTitle, setVideoTitle] = useState('');
  const [videoUrl, setVideoUrl] = useState('');
  const [videoDesc, setVideoDesc] = useState('');
  const [videoCat, setVideoCat] = useState<VideoCategory>('Sociedade');
  const [videoDuration, setVideoDuration] = useState('06:00');
  const [videoFeatured, setVideoFeatured] = useState(false);

  // Estado formulário Notícia
  const [editingNewsId, setEditingNewsId] = useState<string | null>(null);
  const [newsTitle, setNewsTitle] = useState('');
  const [newsSummary, setNewsSummary] = useState('');
  const [newsContent, setNewsContent] = useState('');
  const [newsCat, setNewsCat] = useState<VideoCategory>('Sociedade');
  const [newsImage, setNewsImage] = useState('');
  const [newsBreaking, setNewsBreaking] = useState(false);

  function showToast(msg: string) {
    setErrorMsg(null);
    setToast(msg);
    setTimeout(() => setToast(null), 3000);
  }

  async function apiFetch(path: string, options: RequestInit = {}) {
    const headers: Record<string, string> = {
      'Content-Type': 'application/json',
      ...(options.headers as Record<string, string> | undefined),
    };
    if (token) {
      headers.Authorization = `Bearer ${token}`;
    }
    const res = await fetch(path, { ...options, headers });
    const data = await res.json().catch(() => ({}));
    if (!res.ok) {
      throw new Error((data as { error?: string }).error || 'Operação falhou.');
    }
    return data;
  }

  async function loadAuthStatus(currentToken?: string | null) {
    try {
      const headers: Record<string, string> = {};
      if (currentToken) headers.Authorization = `Bearer ${currentToken}`;
      const res = await fetch('/api/admin/status', { headers });
      const data = (await res.json()) as AdminAuthStatus;
      setAuthStatus(data);
    } catch {
      setAuthError('Não foi possível contactar o servidor.');
    }
  }

  async function loadOverview(activeToken: string) {
    const res = await fetch('/api/admin/overview', {
      headers: { Authorization: `Bearer ${activeToken}` },
    });
    if (!res.ok) {
      setToken(null);
      setOverview(null);
      return;
    }
    const data = (await res.json()) as AdminOverviewData;
    setOverview(data);
    setLiveForm(data.live);
  }

  useEffect(() => {
    void loadAuthStatus(token);
  }, [token]);

  async function handleAuthSubmit(e: FormEvent) {
    e.preventDefault();
    setAuthError(null);
    setAuthBusy(true);
    try {
      const endpoint = authStatus?.needsSetup ? '/api/admin/setup' : '/api/admin/login';
      const res = await fetch(endpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: loginEmail, password: loginPassword }),
      });
      const data = (await res.json()) as { token?: string; email?: string; error?: string };
      if (!res.ok || !data.token) {
        setAuthError(data.error || 'Falha na autenticação.');
        return;
      }
      setToken(data.token);
      setLoginPassword('');
      await loadOverview(data.token);
    } catch {
      setAuthError('Erro de ligação ao servidor.');
    } finally {
      setAuthBusy(false);
    }
  }

  async function handleLogout() {
    if (token) {
      await fetch('/api/admin/logout', {
        method: 'POST',
        headers: { Authorization: `Bearer ${token}` },
      }).catch(() => undefined);
    }
    setToken(null);
    setOverview(null);
  }

  async function handleSaveLive(e: FormEvent) {
    e.preventDefault();
    if (!liveForm || !token) return;
    try {
      await apiFetch('/api/admin/live', {
        method: 'PUT',
        body: JSON.stringify(liveForm),
      });
      await loadOverview(token);
      onDataChanged();
      showToast('Estado Em Directo actualizado.');
    } catch (err) {
      setErrorMsg((err as Error).message);
    }
  }

  async function handleQuickToggleLive() {
    if (!overview || !token) return;
    try {
      const next = { ...overview.live, isLive: !overview.live.isLive };
      await apiFetch('/api/admin/live', { method: 'PUT', body: JSON.stringify(next) });
      await loadOverview(token);
      onDataChanged();
      showToast(next.isLive ? 'Transmissão Em Directo ACTIVADA.' : 'Transmissão Em Directo DESACTIVADA.');
    } catch (err) {
      setErrorMsg((err as Error).message);
    }
  }

  async function handleSaveVideo(e: FormEvent) {
    e.preventDefault();
    if (!token) return;
    try {
      const payload = {
        title: videoTitle,
        url: videoUrl,
        description: videoDesc,
        category: videoCat,
        duration: videoDuration,
        featured: videoFeatured,
      };
      if (editingVideoId) {
        await apiFetch(`/api/admin/videos/${editingVideoId}`, { method: 'PUT', body: JSON.stringify(payload) });
        showToast('Reportagem actualizada.');
      } else {
        await apiFetch('/api/admin/videos', { method: 'POST', body: JSON.stringify(payload) });
        showToast('Reportagem adicionada.');
      }
      setEditingVideoId(null);
      setVideoTitle('');
      setVideoUrl('');
      setVideoDesc('');
      setVideoFeatured(false);
      await loadOverview(token);
      onDataChanged();
    } catch (err) {
      setErrorMsg((err as Error).message);
    }
  }

  async function handleDeleteVideo(id: string) {
    if (!token) return;
    try {
      await apiFetch(`/api/admin/videos/${id}`, { method: 'DELETE' });
      await loadOverview(token);
      onDataChanged();
      showToast('Reportagem eliminada.');
    } catch (err) {
      setErrorMsg((err as Error).message);
    }
  }

  async function handleSaveNews(e: FormEvent) {
    e.preventDefault();
    if (!token) return;
    try {
      const payload = {
        title: newsTitle,
        summary: newsSummary,
        content: newsContent,
        category: newsCat,
        imageUrl: newsImage,
        breaking: newsBreaking,
      };
      if (editingNewsId) {
        await apiFetch(`/api/admin/news/${editingNewsId}`, { method: 'PUT', body: JSON.stringify(payload) });
        showToast('Notícia actualizada.');
      } else {
        await apiFetch('/api/admin/news', { method: 'POST', body: JSON.stringify(payload) });
        showToast('Notícia publicada.');
      }
      setEditingNewsId(null);
      setNewsTitle('');
      setNewsSummary('');
      setNewsContent('');
      setNewsImage('');
      setNewsBreaking(false);
      await loadOverview(token);
      onDataChanged();
    } catch (err) {
      setErrorMsg((err as Error).message);
    }
  }

  async function handleDeleteNews(id: string) {
    if (!token) return;
    try {
      await apiFetch(`/api/admin/news/${id}`, { method: 'DELETE' });
      await loadOverview(token);
      onDataChanged();
      showToast('Notícia eliminada.');
    } catch (err) {
      setErrorMsg((err as Error).message);
    }
  }

  async function handleSaveSchedule(item: Partial<ScheduleItem>, id?: string) {
    if (!token) return;
    try {
      if (id) {
        await apiFetch(`/api/admin/schedule/${id}`, { method: 'PUT', body: JSON.stringify(item) });
      } else {
        await apiFetch('/api/admin/schedule', { method: 'POST', body: JSON.stringify(item) });
      }
      await loadOverview(token);
      onDataChanged();
      showToast('Programação guardada.');
    } catch (err) {
      setErrorMsg((err as Error).message);
    }
  }

  async function handleDeleteSchedule(id: string) {
    if (!token) return;
    try {
      await apiFetch(`/api/admin/schedule/${id}`, { method: 'DELETE' });
      await loadOverview(token);
      onDataChanged();
      showToast('Programa removido.');
    } catch (err) {
      setErrorMsg((err as Error).message);
    }
  }

  async function handleSaveAd(ad: Partial<AdSlot>, id?: string) {
    if (!token) return;
    try {
      if (id) {
        await apiFetch(`/api/admin/ads/${id}`, { method: 'PUT', body: JSON.stringify(ad) });
      } else {
        await apiFetch('/api/admin/ads', { method: 'POST', body: JSON.stringify(ad) });
      }
      await loadOverview(token);
      onDataChanged();
      showToast('Publicidade actualizada.');
    } catch (err) {
      setErrorMsg((err as Error).message);
    }
  }

  async function handleDeleteAd(id: string) {
    if (!token) return;
    try {
      await apiFetch(`/api/admin/ads/${id}`, { method: 'DELETE' });
      await loadOverview(token);
      onDataChanged();
      showToast('Anúncio eliminado.');
    } catch (err) {
      setErrorMsg((err as Error).message);
    }
  }

  async function handleUpdateMessageStatus(id: string, status: MessageStatus) {
    if (!token) return;
    try {
      await apiFetch(`/api/admin/messages/${id}`, { method: 'PUT', body: JSON.stringify({ status }) });
      await loadOverview(token);
      showToast('Estado da mensagem actualizado.');
    } catch (err) {
      setErrorMsg((err as Error).message);
    }
  }

  async function handleDeleteMessage(id: string) {
    if (!token) return;
    try {
      await apiFetch(`/api/admin/messages/${id}`, { method: 'DELETE' });
      await loadOverview(token);
      showToast('Mensagem eliminada.');
    } catch (err) {
      setErrorMsg((err as Error).message);
    }
  }

  // Ecrã de login / configuração inicial segura
  if (!token || !overview) {
    return (
      <div className="min-h-screen bg-slate-50 dark:bg-navy-950 flex flex-col">
        <header className="bg-white dark:bg-navy-900 border-b border-slate-200 dark:border-slate-800 px-4 sm:px-6 h-16 flex items-center justify-between">
          <BrandLogo onClick={onBackToSite} />
          <button
            type="button"
            onClick={onBackToSite}
            className="inline-flex items-center gap-1.5 text-sm font-medium text-slate-700 dark:text-slate-200 hover:underline cursor-pointer"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Voltar ao site</span>
          </button>
        </header>

        <main className="flex-1 flex items-center justify-center p-4">
          <div className="w-full max-w-md bg-white dark:bg-navy-900 border border-slate-200 dark:border-slate-800 rounded-lg p-6 sm:p-8 shadow-sm">
            <div className="flex items-center gap-2 text-red-600 dark:text-red-400 mb-2">
              <Lock className="w-5 h-5" />
              <span className="text-xs font-bold uppercase tracking-wider">Área Protegida</span>
            </div>
            <h1 className="font-display text-3xl font-bold text-navy-900 dark:text-white">
              {authStatus?.needsSetup ? 'Configurar Administrador' : 'Painel de Administração'}
            </h1>
            <p className="mt-2 text-sm text-slate-600 dark:text-slate-300">
              {authStatus?.needsSetup
                ? 'Primeiro acesso: defina o e-mail e a palavra-passe do administrador para proteger o painel da echpro ei tv.'
                : 'Inicie sessão para gerir directos, vídeos, notícias, programação, publicidade e mensagens.'}
            </p>

            <form onSubmit={handleAuthSubmit} className="mt-6 space-y-4">
              <div>
                <label htmlFor="admin-email" className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">
                  E-mail de administrador
                </label>
                <input
                  id="admin-email"
                  type="email"
                  required
                  value={loginEmail}
                  onChange={(e) => setLoginEmail(e.target.value)}
                  placeholder="ebenchume@sapo.mz"
                  className="w-full px-3 py-2.5 text-sm rounded border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-navy-950 text-slate-900 dark:text-white"
                />
              </div>
              <div>
                <label htmlFor="admin-password" className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">
                  Palavra-passe {authStatus?.needsSetup ? '(mínimo 8 caracteres)' : ''}
                </label>
                <input
                  id="admin-password"
                  type="password"
                  required
                  minLength={authStatus?.needsSetup ? 8 : 1}
                  value={loginPassword}
                  onChange={(e) => setLoginPassword(e.target.value)}
                  className="w-full px-3 py-2.5 text-sm rounded border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-navy-950 text-slate-900 dark:text-white"
                />
              </div>

              {authError && (
                <p className="text-xs text-red-600 dark:text-red-400 font-medium">{authError}</p>
              )}

              <button
                type="submit"
                disabled={authBusy}
                className="w-full py-2.5 rounded bg-navy-900 hover:bg-navy-800 dark:bg-red-600 dark:hover:bg-red-700 text-white text-sm font-semibold disabled:opacity-60 cursor-pointer"
              >
                {authBusy
                  ? 'A processar...'
                  : authStatus?.needsSetup
                  ? 'Criar conta de administrador'
                  : 'Entrar no painel'}
              </button>
            </form>
          </div>
        </main>
      </div>
    );
  }

  const unreadCount = overview.messages.filter((m) => m.status === 'novo').length;
  const maxDaily = Math.max(...overview.stats.dailyHistory.map((d) => d.count), 1);

  const tabs: Array<{ id: AdminTab; label: string; icon: typeof BarChart3 }> = [
    { id: 'stats', label: 'Estatísticas', icon: BarChart3 },
    { id: 'live', label: 'Em Directo', icon: Radio },
    { id: 'videos', label: 'Reportagens', icon: Video },
    { id: 'news', label: 'Notícias', icon: FileText },
    { id: 'schedule', label: 'Programação', icon: CalendarDays },
    { id: 'ads', label: 'Publicidade', icon: Megaphone },
    { id: 'messages', label: `Mensagens (${unreadCount})`, icon: MessageSquare },
    { id: 'deploy', label: 'Publicar', icon: Rocket },
  ];

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-navy-950 text-slate-900 dark:text-slate-100">
      <header className="sticky top-0 z-30 bg-white dark:bg-navy-900 border-b border-slate-200 dark:border-slate-800">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-4">
          <div className="flex items-center gap-4">
            <BrandLogo onClick={onBackToSite} />
            <span className="hidden sm:inline text-xs font-semibold text-slate-500 dark:text-slate-400">
              Administração
            </span>
          </div>
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={onBackToSite}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded border border-slate-200 dark:border-slate-700 text-xs font-semibold hover:bg-slate-100 dark:hover:bg-navy-800 cursor-pointer"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              <span>Ver site</span>
            </button>
            <button
              type="button"
              onClick={() => void handleLogout()}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded bg-navy-900 text-white dark:bg-red-600 text-xs font-semibold hover:opacity-90 cursor-pointer"
            >
              <LogOut className="w-3.5 h-3.5" />
              <span>Sair</span>
            </button>
          </div>
        </div>
      </header>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-8">
        {/* Navegação de separadores */}
        <div className="flex flex-wrap gap-1.5 mb-6 pb-4 border-b border-slate-200 dark:border-slate-800">
          {tabs.map((item) => {
            const Icon = item.icon;
            const active = tab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => setTab(item.id)}
                className={`inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold rounded transition-colors whitespace-nowrap cursor-pointer ${
                  active
                    ? 'bg-navy-900 text-white dark:bg-red-600'
                    : 'bg-white dark:bg-navy-900 border border-slate-200 dark:border-slate-800 text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-navy-800'
                }`}
              >
                <Icon className="w-3.5 h-3.5" />
                <span>{item.label}</span>
              </button>
            );
          })}
        </div>

        {toast && (
          <div className="mb-4 px-4 py-3 rounded bg-emerald-50 border border-emerald-200 text-emerald-900 dark:bg-emerald-950/50 dark:border-emerald-800 dark:text-emerald-200 text-sm">
            {toast}
          </div>
        )}
        {errorMsg && (
          <div className="mb-4 px-4 py-3 rounded bg-red-50 border border-red-200 text-red-900 dark:bg-red-950/50 dark:border-red-800 dark:text-red-200 text-sm">
            {errorMsg}
          </div>
        )}

        <div className="bg-white dark:bg-navy-900 border border-slate-200 dark:border-slate-800 rounded-lg p-5 sm:p-7">
          {tab === 'stats' && (
            <div className="space-y-8">
              <div className="flex flex-wrap items-center justify-between gap-4">
                <div>
                  <h2 className="font-display text-2xl font-bold text-navy-900 dark:text-white">
                    Resumo e Estatísticas
                  </h2>
                  <p className="text-xs text-slate-500 dark:text-slate-400">
                    Dados em tempo real do servidor da echpro ei tv.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => void handleQuickToggleLive()}
                  className={`inline-flex items-center gap-2 px-4 py-2 rounded text-xs font-bold uppercase tracking-wide cursor-pointer ${
                    overview.live.isLive
                      ? 'bg-red-600 text-white hover:bg-red-700'
                      : 'bg-navy-900 text-white dark:bg-slate-100 dark:text-navy-900'
                  }`}
                >
                  <Radio className="w-4 h-4" />
                  <span>{overview.live.isLive ? 'Terminar Em Directo' : 'Activar Em Directo'}</span>
                </button>
              </div>

              <div className="grid grid-cols-2 lg:grid-cols-5 gap-4">
                {[
                  { label: 'Total de visitas', value: overview.stats.totalVisits.toLocaleString('pt-MZ') },
                  { label: 'Visitas hoje', value: overview.stats.todayVisits.toLocaleString('pt-MZ') },
                  {
                    label: 'Cliques em anúncios',
                    value: overview.ads
                      .reduce((sum, ad) => sum + (ad.clicks || 0), 0)
                      .toLocaleString('pt-MZ'),
                  },
                  { label: 'Reportagens / Notícias', value: `${overview.videos.length} / ${overview.news.length}` },
                  { label: 'Mensagens por ler', value: String(unreadCount) },
                ].map((kpi) => (
                  <div key={kpi.label} className="p-4 rounded-lg bg-slate-50 dark:bg-navy-950 border border-slate-200 dark:border-slate-800">
                    <p className="text-xs text-slate-500 dark:text-slate-400">{kpi.label}</p>
                    <p className="mt-1 font-mono text-2xl font-semibold tabular-nums text-navy-900 dark:text-white">
                      {kpi.value}
                    </p>
                  </div>
                ))}
              </div>

              <div>
                <h3 className="text-sm font-bold text-navy-900 dark:text-white mb-4">
                  Visitas diárias (últimos 7 dias)
                </h3>
                <div className="h-44 flex items-end gap-2 sm:gap-4 border-b border-slate-200 dark:border-slate-800 pb-2">
                  {overview.stats.dailyHistory.slice(-7).map((day) => {
                    const pct = Math.max(8, Math.round((day.count / maxDaily) * 100));
                    return (
                      <div key={day.date} className="flex-1 flex flex-col items-center gap-1.5 h-full justify-end">
                        <span className="text-[11px] font-mono tabular-nums text-slate-600 dark:text-slate-400">
                          {day.count}
                        </span>
                        <div
                          className="w-full max-w-12 rounded-t bg-navy-900 dark:bg-red-600 transition-all"
                          style={{ height: `${pct}%` }}
                        />
                        <span className="text-[10px] font-mono text-slate-500 dark:text-slate-400">
                          {day.date.slice(5)}
                        </span>
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>
          )}

          {tab === 'live' && liveForm && (
            <form onSubmit={handleSaveLive} className="space-y-5 max-w-3xl">
              <div className="flex items-center justify-between gap-4 pb-4 border-b border-slate-200 dark:border-slate-800">
                <div>
                  <h2 className="font-display text-2xl font-bold text-navy-900 dark:text-white">
                    Controlo Em Directo
                  </h2>
                  <p className="text-xs text-slate-500 dark:text-slate-400">
                    Active o sinal e cole apenas a ligação do YouTube Live ou Facebook Live.
                  </p>
                </div>
                <label className="inline-flex items-center gap-2 text-sm font-bold text-red-600 dark:text-red-400 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={liveForm.isLive}
                    onChange={(e) => setLiveForm({ ...liveForm, isLive: e.target.checked })}
                    className="w-4 h-4 accent-red-600"
                  />
                  <span>EM DIRECTO</span>
                </label>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-medium mb-1">Plataforma principal</label>
                  <select
                    value={liveForm.activePlatform}
                    onChange={(e) => setLiveForm({ ...liveForm, activePlatform: e.target.value as VideoPlatform })}
                    className="w-full px-3 py-2 text-sm rounded border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-navy-950"
                  >
                    <option value="youtube">YouTube Live</option>
                    <option value="facebook">Facebook Live</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-medium mb-1">Título da emissão</label>
                  <input
                    type="text"
                    value={liveForm.title}
                    onChange={(e) => setLiveForm({ ...liveForm, title: e.target.value })}
                    className="w-full px-3 py-2 text-sm rounded border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-navy-950"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-medium mb-1">Ligação YouTube Live</label>
                <input
                  type="url"
                  value={liveForm.youtubeUrl}
                  onChange={(e) => setLiveForm({ ...liveForm, youtubeUrl: e.target.value })}
                  placeholder="https://www.youtube.com/watch?v=..."
                  className="w-full px-3 py-2 text-sm rounded border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-navy-950 font-mono"
                />
              </div>

              <div>
                <label className="block text-xs font-medium mb-1">Ligação Facebook Live</label>
                <input
                  type="url"
                  value={liveForm.facebookUrl}
                  onChange={(e) => setLiveForm({ ...liveForm, facebookUrl: e.target.value })}
                  placeholder="https://www.facebook.com/.../videos/..."
                  className="w-full px-3 py-2 text-sm rounded border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-navy-950 font-mono"
                />
              </div>

              <div>
                <label className="block text-xs font-medium mb-1">Descrição</label>
                <textarea
                  rows={2}
                  value={liveForm.description}
                  onChange={(e) => setLiveForm({ ...liveForm, description: e.target.value })}
                  className="w-full px-3 py-2 text-sm rounded border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-navy-950"
                />
              </div>

              <div className="pt-4 border-t border-slate-200 dark:border-slate-800">
                <h3 className="text-sm font-bold mb-3">Mensagem quando fora do ar (próximo programa)</h3>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  <input
                    type="text"
                    value={liveForm.nextProgramTitle}
                    onChange={(e) => setLiveForm({ ...liveForm, nextProgramTitle: e.target.value })}
                    placeholder="Nome do programa"
                    className="px-3 py-2 text-sm rounded border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-navy-950"
                  />
                  <input
                    type="text"
                    value={liveForm.nextProgramTime}
                    onChange={(e) => setLiveForm({ ...liveForm, nextProgramTime: e.target.value })}
                    placeholder="Ex.: 19:30 (CAT)"
                    className="px-3 py-2 text-sm rounded border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-navy-950"
                  />
                  <input
                    type="text"
                    value={liveForm.nextProgramHost}
                    onChange={(e) => setLiveForm({ ...liveForm, nextProgramHost: e.target.value })}
                    placeholder="Apresentação"
                    className="px-3 py-2 text-sm rounded border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-navy-950"
                  />
                </div>
              </div>

              <button
                type="submit"
                className="px-6 py-2.5 rounded bg-red-600 hover:bg-red-700 text-white text-sm font-semibold cursor-pointer"
              >
                Guardar estado Em Directo
              </button>
            </form>
          )}

          {tab === 'videos' && (
            <div className="space-y-8">
              <form
                onSubmit={handleSaveVideo}
                className="p-5 rounded-lg bg-slate-50 dark:bg-navy-950 border border-slate-200 dark:border-slate-800 space-y-4"
              >
                <h3 className="text-base font-bold text-navy-900 dark:text-white">
                  {editingVideoId ? 'Editar reportagem' : 'Adicionar reportagem (YouTube ou Facebook)'}
                </h3>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <input
                    type="text"
                    required
                    value={videoTitle}
                    onChange={(e) => setVideoTitle(e.target.value)}
                    placeholder="Título da reportagem *"
                    className="px-3 py-2 text-sm rounded border border-slate-300 dark:border-slate-700 bg-white dark:bg-navy-900"
                  />
                  <input
                    type="url"
                    required
                    value={videoUrl}
                    onChange={(e) => setVideoUrl(e.target.value)}
                    placeholder="Cole a ligação do YouTube ou Facebook *"
                    className="px-3 py-2 text-sm rounded border border-slate-300 dark:border-slate-700 bg-white dark:bg-navy-900 font-mono"
                  />
                  <select
                    value={videoCat}
                    onChange={(e) => setVideoCat(e.target.value as VideoCategory)}
                    className="px-3 py-2 text-sm rounded border border-slate-300 dark:border-slate-700 bg-white dark:bg-navy-900"
                  >
                    {CATEGORIES.map((cat) => (
                      <option key={cat} value={cat}>{cat}</option>
                    ))}
                  </select>
                  <input
                    type="text"
                    value={videoDuration}
                    onChange={(e) => setVideoDuration(e.target.value)}
                    placeholder="Duração (ex.: 06:45)"
                    className="px-3 py-2 text-sm rounded border border-slate-300 dark:border-slate-700 bg-white dark:bg-navy-900 font-mono"
                  />
                </div>
                <textarea
                  rows={2}
                  value={videoDesc}
                  onChange={(e) => setVideoDesc(e.target.value)}
                  placeholder="Descrição da reportagem"
                  className="w-full px-3 py-2 text-sm rounded border border-slate-300 dark:border-slate-700 bg-white dark:bg-navy-900"
                />
                <label className="inline-flex items-center gap-2 text-xs font-medium cursor-pointer">
                  <input
                    type="checkbox"
                    checked={videoFeatured}
                    onChange={(e) => setVideoFeatured(e.target.checked)}
                  />
                  <span>Definir como destaque principal na página inicial</span>
                </label>
                <div className="flex gap-2">
                  <button
                    type="submit"
                    className="inline-flex items-center gap-1.5 px-4 py-2 rounded bg-navy-900 hover:bg-navy-800 dark:bg-red-600 dark:hover:bg-red-700 text-white text-xs font-semibold cursor-pointer"
                  >
                    <Plus className="w-4 h-4" />
                    <span>{editingVideoId ? 'Guardar alterações' : 'Adicionar vídeo'}</span>
                  </button>
                  {editingVideoId && (
                    <button
                      type="button"
                      onClick={() => {
                        setEditingVideoId(null);
                        setVideoTitle('');
                        setVideoUrl('');
                        setVideoDesc('');
                      }}
                      className="px-4 py-2 rounded border border-slate-300 dark:border-slate-700 text-xs font-semibold cursor-pointer"
                    >
                      Cancelar
                    </button>
                  )}
                </div>
              </form>

              <div className="divide-y divide-slate-200 dark:divide-slate-800 border-t border-slate-200 dark:border-slate-800">
                {overview.videos.map((v) => (
                  <div key={v.id} className="py-3.5 flex flex-wrap items-center justify-between gap-3">
                    <div className="min-w-0 flex-1">
                      <p className="text-xs text-slate-500 dark:text-slate-400">
                        {v.category} · {v.platform === 'youtube' ? 'YouTube' : 'Facebook'} · {v.date}
                        {v.featured ? ' · Destaque' : ''}
                        {v.isSample ? ' · Exemplo' : ''}
                      </p>
                      <p className="text-sm font-bold text-navy-900 dark:text-white truncate">{v.title}</p>
                    </div>
                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => {
                          setEditingVideoId(v.id);
                          setVideoTitle(v.title);
                          setVideoUrl(v.url);
                          setVideoDesc(v.description);
                          setVideoCat(v.category);
                          setVideoDuration(v.duration);
                          setVideoFeatured(v.featured);
                        }}
                        className="px-3 py-1.5 text-xs font-semibold rounded border border-slate-300 dark:border-slate-700 cursor-pointer"
                      >
                        Editar
                      </button>
                      <button
                        type="button"
                        onClick={() => void handleDeleteVideo(v.id)}
                        className="p-1.5 text-red-600 hover:bg-red-50 dark:hover:bg-red-950/40 rounded cursor-pointer"
                        aria-label="Eliminar reportagem"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {tab === 'news' && (
            <div className="space-y-8">
              <form
                onSubmit={handleSaveNews}
                className="p-5 rounded-lg bg-slate-50 dark:bg-navy-950 border border-slate-200 dark:border-slate-800 space-y-4"
              >
                <h3 className="text-base font-bold text-navy-900 dark:text-white">
                  {editingNewsId ? 'Editar notícia' : 'Publicar nova notícia'}
                </h3>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <input
                    type="text"
                    required
                    value={newsTitle}
                    onChange={(e) => setNewsTitle(e.target.value)}
                    placeholder="Título da notícia *"
                    className="px-3 py-2 text-sm rounded border border-slate-300 dark:border-slate-700 bg-white dark:bg-navy-900"
                  />
                  <select
                    value={newsCat}
                    onChange={(e) => setNewsCat(e.target.value as VideoCategory)}
                    className="px-3 py-2 text-sm rounded border border-slate-300 dark:border-slate-700 bg-white dark:bg-navy-900"
                  >
                    {CATEGORIES.map((cat) => (
                      <option key={cat} value={cat}>{cat}</option>
                    ))}
                  </select>
                </div>
                <input
                  type="text"
                  value={newsSummary}
                  onChange={(e) => setNewsSummary(e.target.value)}
                  placeholder="Resumo curto (aparece nos cartões)"
                  className="w-full px-3 py-2 text-sm rounded border border-slate-300 dark:border-slate-700 bg-white dark:bg-navy-900"
                />
                <input
                  type="text"
                  value={newsImage}
                  onChange={(e) => setNewsImage(e.target.value)}
                  placeholder="URL da imagem (opcional)"
                  className="w-full px-3 py-2 text-sm rounded border border-slate-300 dark:border-slate-700 bg-white dark:bg-navy-900"
                />
                <textarea
                  rows={4}
                  required
                  value={newsContent}
                  onChange={(e) => setNewsContent(e.target.value)}
                  placeholder="Texto completo da notícia *"
                  className="w-full px-3 py-2 text-sm rounded border border-slate-300 dark:border-slate-700 bg-white dark:bg-navy-900"
                />
                <label className="inline-flex items-center gap-2 text-xs font-medium cursor-pointer">
                  <input
                    type="checkbox"
                    checked={newsBreaking}
                    onChange={(e) => setNewsBreaking(e.target.checked)}
                  />
                  <span>Mostrar na barra de Última Hora</span>
                </label>
                <div className="flex gap-2">
                  <button
                    type="submit"
                    className="inline-flex items-center gap-1.5 px-4 py-2 rounded bg-navy-900 hover:bg-navy-800 dark:bg-red-600 dark:hover:bg-red-700 text-white text-xs font-semibold cursor-pointer"
                  >
                    <Plus className="w-4 h-4" />
                    <span>{editingNewsId ? 'Guardar alterações' : 'Publicar notícia'}</span>
                  </button>
                  {editingNewsId && (
                    <button
                      type="button"
                      onClick={() => {
                        setEditingNewsId(null);
                        setNewsTitle('');
                        setNewsSummary('');
                        setNewsContent('');
                        setNewsImage('');
                      }}
                      className="px-4 py-2 rounded border border-slate-300 dark:border-slate-700 text-xs font-semibold cursor-pointer"
                    >
                      Cancelar
                    </button>
                  )}
                </div>
              </form>

              <div className="divide-y divide-slate-200 dark:divide-slate-800 border-t border-slate-200 dark:border-slate-800">
                {overview.news.map((n) => (
                  <div key={n.id} className="py-3.5 flex flex-wrap items-center justify-between gap-3">
                    <div className="min-w-0 flex-1">
                      <p className="text-xs text-slate-500 dark:text-slate-400">
                        {n.category} · {n.date}
                        {n.breaking ? ' · Última Hora' : ''}
                        {n.isSample ? ' · Exemplo' : ''}
                      </p>
                      <p className="text-sm font-bold text-navy-900 dark:text-white truncate">{n.title}</p>
                    </div>
                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => {
                          setEditingNewsId(n.id);
                          setNewsTitle(n.title);
                          setNewsSummary(n.summary);
                          setNewsContent(n.content);
                          setNewsCat(n.category);
                          setNewsImage(n.imageUrl);
                          setNewsBreaking(n.breaking);
                        }}
                        className="px-3 py-1.5 text-xs font-semibold rounded border border-slate-300 dark:border-slate-700 cursor-pointer"
                      >
                        Editar
                      </button>
                      <button
                        type="button"
                        onClick={() => void handleDeleteNews(n.id)}
                        className="p-1.5 text-red-600 hover:bg-red-50 dark:hover:bg-red-950/40 rounded cursor-pointer"
                        aria-label="Eliminar notícia"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {tab === 'schedule' && (
            <AdminScheduleTab
              schedule={overview.schedule}
              onSave={handleSaveSchedule}
              onDelete={handleDeleteSchedule}
            />
          )}

          {tab === 'ads' && (
            <AdminAdsTab ads={overview.ads} onSave={handleSaveAd} onDelete={handleDeleteAd} />
          )}

          {tab === 'messages' && (
            <AdminMessagesTab
              messages={overview.messages}
              onUpdateStatus={handleUpdateMessageStatus}
              onDelete={handleDeleteMessage}
            />
          )}

          {tab === 'deploy' && <AdminDeployGuideTab />}
        </div>
      </div>
    </div>
  );
}
