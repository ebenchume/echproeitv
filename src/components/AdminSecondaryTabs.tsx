import { useState, type FormEvent } from 'react';
import { Check, ExternalLink, MessageCircle, Plus, Trash2 } from 'lucide-react';
import type {
  AdSlot,
  DayOfWeek,
  MessageStatus,
  PublicMessage,
  ScheduleItem,
} from '../types/tv';

const DAYS: DayOfWeek[] = ['Segunda', 'Terça', 'Quarta', 'Quinta', 'Sexta', 'Sábado', 'Domingo'];

interface AdminScheduleTabProps {
  schedule: ScheduleItem[];
  onSave: (item: Partial<ScheduleItem>, id?: string) => Promise<void>;
  onDelete: (id: string) => Promise<void>;
}

export function AdminScheduleTab({ schedule, onSave, onDelete }: AdminScheduleTabProps) {
  const [editingId, setEditingId] = useState<string | null>(null);
  const [day, setDay] = useState<DayOfWeek>('Segunda');
  const [startTime, setStartTime] = useState('19:30');
  const [endTime, setEndTime] = useState('20:30');
  const [programName, setProgramName] = useState('');
  const [description, setDescription] = useState('');
  const [host, setHost] = useState('Redacção echpro ei tv');

  function reset() {
    setEditingId(null);
    setDay('Segunda');
    setStartTime('19:30');
    setEndTime('20:30');
    setProgramName('');
    setDescription('');
    setHost('Redacção echpro ei tv');
  }

  function startEdit(item: ScheduleItem) {
    setEditingId(item.id);
    setDay(item.day);
    setStartTime(item.startTime);
    setEndTime(item.endTime);
    setProgramName(item.programName);
    setDescription(item.description);
    setHost(item.host);
  }

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    await onSave({ day, startTime, endTime, programName, description, host }, editingId || undefined);
    reset();
  }

  return (
    <div className="space-y-8">
      <form
        onSubmit={handleSubmit}
        className="p-5 rounded-lg bg-slate-50 dark:bg-navy-950 border border-slate-200 dark:border-slate-800 space-y-4"
      >
        <h3 className="text-base font-bold text-navy-900 dark:text-white">
          {editingId ? 'Editar programa' : 'Adicionar programa à grelha'}
        </h3>
        <div className="grid grid-cols-1 sm:grid-cols-4 gap-3">
          <select
            value={day}
            onChange={(e) => setDay(e.target.value as DayOfWeek)}
            className="px-3 py-2 text-sm rounded border border-slate-300 dark:border-slate-700 bg-white dark:bg-navy-900 text-slate-900 dark:text-white"
          >
            {DAYS.map((d) => (
              <option key={d} value={d}>{d}</option>
            ))}
          </select>
          <input
            type="time"
            required
            value={startTime}
            onChange={(e) => setStartTime(e.target.value)}
            className="px-3 py-2 text-sm rounded border border-slate-300 dark:border-slate-700 bg-white dark:bg-navy-900 text-slate-900 dark:text-white font-mono"
          />
          <input
            type="time"
            required
            value={endTime}
            onChange={(e) => setEndTime(e.target.value)}
            className="px-3 py-2 text-sm rounded border border-slate-300 dark:border-slate-700 bg-white dark:bg-navy-900 text-slate-900 dark:text-white font-mono"
          />
          <input
            type="text"
            value={host}
            onChange={(e) => setHost(e.target.value)}
            placeholder="Apresentação"
            className="px-3 py-2 text-sm rounded border border-slate-300 dark:border-slate-700 bg-white dark:bg-navy-900 text-slate-900 dark:text-white"
          />
        </div>
        <input
          type="text"
          required
          value={programName}
          onChange={(e) => setProgramName(e.target.value)}
          placeholder="Nome do programa *"
          className="w-full px-3 py-2 text-sm rounded border border-slate-300 dark:border-slate-700 bg-white dark:bg-navy-900 text-slate-900 dark:text-white"
        />
        <textarea
          rows={2}
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          placeholder="Descrição breve do programa"
          className="w-full px-3 py-2 text-sm rounded border border-slate-300 dark:border-slate-700 bg-white dark:bg-navy-900 text-slate-900 dark:text-white"
        />
        <div className="flex gap-2">
          <button
            type="submit"
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded bg-navy-900 hover:bg-navy-800 dark:bg-red-600 dark:hover:bg-red-700 text-white text-xs font-semibold cursor-pointer"
          >
            <Plus className="w-4 h-4" />
            <span>{editingId ? 'Guardar alterações' : 'Adicionar programa'}</span>
          </button>
          {editingId && (
            <button
              type="button"
              onClick={reset}
              className="px-4 py-2 rounded border border-slate-300 dark:border-slate-700 text-xs font-semibold text-slate-700 dark:text-slate-300 cursor-pointer"
            >
              Cancelar
            </button>
          )}
        </div>
      </form>

      <div className="divide-y divide-slate-200 dark:divide-slate-800 border-t border-slate-200 dark:border-slate-800">
        {schedule.map((item) => (
          <div key={item.id} className="py-3.5 flex flex-wrap items-center justify-between gap-3">
            <div>
              <p className="text-xs font-mono tabular-nums text-red-600 dark:text-red-400">
                {item.day} · {item.startTime} — {item.endTime}
              </p>
              <p className="text-sm font-bold text-navy-900 dark:text-white">{item.programName}</p>
              <p className="text-xs text-slate-600 dark:text-slate-400">{item.host}</p>
            </div>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => startEdit(item)}
                className="px-3 py-1.5 text-xs font-semibold rounded border border-slate-300 dark:border-slate-700 text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-navy-800 cursor-pointer"
              >
                Editar
              </button>
              <button
                type="button"
                onClick={() => void onDelete(item.id)}
                className="p-1.5 text-red-600 hover:bg-red-50 dark:hover:bg-red-950/40 rounded cursor-pointer"
                aria-label="Eliminar programa"
              >
                <Trash2 className="w-4 h-4" />
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

interface AdminAdsTabProps {
  ads: AdSlot[];
  onSave: (ad: Partial<AdSlot>, id?: string) => Promise<void>;
  onDelete: (id: string) => Promise<void>;
}

export function AdminAdsTab({ ads, onSave, onDelete }: AdminAdsTabProps) {
  const [editingId, setEditingId] = useState<string | null>(null);
  const [advertiserName, setAdvertiserName] = useState('');
  const [tagline, setTagline] = useState('');
  const [description, setDescription] = useState('');
  const [imageUrl, setImageUrl] = useState('');
  const [contactPhone, setContactPhone] = useState('+258 827473434');
  const [targetUrl, setTargetUrl] = useState('#participacao');
  const [active, setActive] = useState(true);

  function reset() {
    setEditingId(null);
    setAdvertiserName('');
    setTagline('');
    setDescription('');
    setImageUrl('');
    setContactPhone('+258 827473434');
    setTargetUrl('#participacao');
    setActive(true);
  }

  function startEdit(ad: AdSlot) {
    setEditingId(ad.id);
    setAdvertiserName(ad.advertiserName);
    setTagline(ad.tagline);
    setDescription(ad.description);
    setImageUrl(ad.imageUrl);
    setContactPhone(ad.contactPhone);
    setTargetUrl(ad.targetUrl);
    setActive(ad.active);
  }

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    await onSave(
      { advertiserName, tagline, description, imageUrl, contactPhone, targetUrl, active },
      editingId || undefined
    );
    reset();
  }

  return (
    <div className="space-y-8">
      <form
        onSubmit={handleSubmit}
        className="p-5 rounded-lg bg-slate-50 dark:bg-navy-950 border border-slate-200 dark:border-slate-800 space-y-4"
      >
        <h3 className="text-base font-bold text-navy-900 dark:text-white">
          {editingId ? 'Editar anúncio' : 'Novo espaço publicitário'}
        </h3>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <input
            type="text"
            required
            value={advertiserName}
            onChange={(e) => setAdvertiserName(e.target.value)}
            placeholder="Nome do anunciante *"
            className="px-3 py-2 text-sm rounded border border-slate-300 dark:border-slate-700 bg-white dark:bg-navy-900 text-slate-900 dark:text-white"
          />
          <input
            type="text"
            required
            value={tagline}
            onChange={(e) => setTagline(e.target.value)}
            placeholder="Slogan / chamada *"
            className="px-3 py-2 text-sm rounded border border-slate-300 dark:border-slate-700 bg-white dark:bg-navy-900 text-slate-900 dark:text-white"
          />
          <input
            type="text"
            value={imageUrl}
            onChange={(e) => setImageUrl(e.target.value)}
            placeholder="URL da imagem (opcional)"
            className="px-3 py-2 text-sm rounded border border-slate-300 dark:border-slate-700 bg-white dark:bg-navy-900 text-slate-900 dark:text-white"
          />
          <input
            type="text"
            value={contactPhone}
            onChange={(e) => setContactPhone(e.target.value)}
            placeholder="Telefone de contacto"
            className="px-3 py-2 text-sm rounded border border-slate-300 dark:border-slate-700 bg-white dark:bg-navy-900 text-slate-900 dark:text-white"
          />
        </div>
        <textarea
          rows={2}
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          placeholder="Descrição da oferta ou campanha"
          className="w-full px-3 py-2 text-sm rounded border border-slate-300 dark:border-slate-700 bg-white dark:bg-navy-900 text-slate-900 dark:text-white"
        />
        <label className="inline-flex items-center gap-2 text-xs font-medium text-slate-700 dark:text-slate-300 cursor-pointer">
          <input type="checkbox" checked={active} onChange={(e) => setActive(e.target.checked)} />
          <span>Anúncio visível no site público</span>
        </label>
        <div className="flex gap-2">
          <button
            type="submit"
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded bg-navy-900 hover:bg-navy-800 dark:bg-red-600 dark:hover:bg-red-700 text-white text-xs font-semibold cursor-pointer"
          >
            <Plus className="w-4 h-4" />
            <span>{editingId ? 'Guardar alterações' : 'Publicar anúncio'}</span>
          </button>
          {editingId && (
            <button
              type="button"
              onClick={reset}
              className="px-4 py-2 rounded border border-slate-300 dark:border-slate-700 text-xs font-semibold text-slate-700 dark:text-slate-300 cursor-pointer"
            >
              Cancelar
            </button>
          )}
        </div>
      </form>

      <div className="divide-y divide-slate-200 dark:divide-slate-800 border-t border-slate-200 dark:border-slate-800">
        {ads.map((ad) => {
          const impressions = ad.impressions || 0;
          const clicks = ad.clicks || 0;
          const ctr = impressions > 0 ? ((clicks / impressions) * 100).toFixed(1) : '0.0';
          return (
            <div key={ad.id} className="py-4 flex flex-wrap items-center justify-between gap-4">
              <div className="min-w-0 flex-1">
                <p className="text-sm font-bold text-navy-900 dark:text-white">{ad.advertiserName}</p>
                <p className="text-xs text-slate-600 dark:text-slate-400">
                  {ad.tagline} · {ad.active ? 'Activo' : 'Inactivo'}
                </p>
                <p className="mt-1.5 text-xs font-mono tabular-nums text-slate-700 dark:text-slate-300">
                  {impressions.toLocaleString('pt-MZ')} visualizações · {clicks.toLocaleString('pt-MZ')} cliques · CTR {ctr}%
                </p>
              </div>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => void onSave({ active: !ad.active }, ad.id)}
                  className="px-3 py-1.5 text-xs font-semibold rounded border border-slate-300 dark:border-slate-700 text-slate-700 dark:text-slate-200 cursor-pointer"
                >
                  {ad.active ? 'Ocultar' : 'Activar'}
                </button>
                <button
                  type="button"
                  onClick={() => startEdit(ad)}
                  className="px-3 py-1.5 text-xs font-semibold rounded border border-slate-300 dark:border-slate-700 text-slate-700 dark:text-slate-200 cursor-pointer"
                >
                  Editar
                </button>
                <button
                  type="button"
                  onClick={() => void onDelete(ad.id)}
                  className="p-1.5 text-red-600 hover:bg-red-50 dark:hover:bg-red-950/40 rounded cursor-pointer"
                  aria-label="Eliminar anúncio"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}

interface AdminMessagesTabProps {
  messages: PublicMessage[];
  onUpdateStatus: (id: string, status: MessageStatus) => Promise<void>;
  onDelete: (id: string) => Promise<void>;
}

export function AdminMessagesTab({ messages, onUpdateStatus, onDelete }: AdminMessagesTabProps) {
  return (
    <div className="space-y-4">
      <p className="text-xs text-slate-500 dark:text-slate-400">
        {messages.length} mensagens recebidas através do formulário de participação do público.
      </p>
      {messages.length === 0 ? (
        <p className="py-10 text-center text-sm text-slate-500 dark:text-slate-400 border border-dashed border-slate-300 dark:border-slate-700 rounded-lg">
          Ainda não recebeu mensagens.
        </p>
      ) : (
        <div className="divide-y divide-slate-200 dark:divide-slate-800 border-t border-slate-200 dark:border-slate-800">
          {messages.map((msg) => {
            const cleanDigits = msg.phone.replace(/\D/g, '');
            return (
              <div key={msg.id} className="py-5 space-y-2">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex flex-wrap items-center gap-2 text-xs">
                    <span className="font-bold text-red-600 dark:text-red-400">{msg.type}</span>
                    <span aria-hidden="true">·</span>
                    <span className="font-semibold text-navy-900 dark:text-white">{msg.name}</span>
                    {msg.location && (
                      <>
                        <span aria-hidden="true">·</span>
                        <span className="text-slate-600 dark:text-slate-400">{msg.location}</span>
                      </>
                    )}
                    <span aria-hidden="true">·</span>
                    <span className="font-mono text-slate-500 dark:text-slate-400">
                      {new Date(msg.createdAt).toLocaleDateString('pt-MZ')}
                    </span>
                    <span aria-hidden="true">·</span>
                    <span className={msg.status === 'novo' ? 'font-bold text-emerald-700 dark:text-emerald-400' : 'text-slate-500'}>
                      {msg.status === 'novo' ? 'Por ler' : msg.status === 'lido' ? 'Lida' : 'Arquivada'}
                    </span>
                  </div>
                  <div className="flex items-center gap-2">
                    {msg.status === 'novo' && (
                      <button
                        type="button"
                        onClick={() => void onUpdateStatus(msg.id, 'lido')}
                        className="inline-flex items-center gap-1 px-2.5 py-1 text-xs font-semibold rounded border border-slate-300 dark:border-slate-700 text-slate-700 dark:text-slate-200 cursor-pointer"
                      >
                        <Check className="w-3.5 h-3.5" />
                        Marcar lida
                      </button>
                    )}
                    {cleanDigits.length >= 8 && (
                      <a
                        href={`https://wa.me/${cleanDigits}`}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1 px-2.5 py-1 text-xs font-semibold rounded bg-emerald-700 text-white hover:bg-emerald-800"
                      >
                        <MessageCircle className="w-3.5 h-3.5" />
                        WhatsApp
                      </a>
                    )}
                    <button
                      type="button"
                      onClick={() => void onDelete(msg.id)}
                      className="p-1.5 text-red-600 hover:bg-red-50 dark:hover:bg-red-950/40 rounded cursor-pointer"
                      aria-label="Eliminar mensagem"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
                <p className="text-sm text-slate-700 dark:text-slate-300 leading-relaxed">{msg.message}</p>
                {(msg.phone || msg.email) && (
                  <p className="text-xs text-slate-500 dark:text-slate-400">
                    {msg.phone && <span>Tel: {msg.phone}</span>}
                    {msg.phone && msg.email && <span className="mx-2">·</span>}
                    {msg.email && <span>E-mail: {msg.email}</span>}
                  </p>
                )}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}

export function AdminDeployGuideTab() {
  return (
    <div className="space-y-6 text-sm text-slate-700 dark:text-slate-300 max-w-3xl leading-relaxed">
      <div>
        <h3 className="text-lg font-bold text-navy-900 dark:text-white">
          Instruções passo a passo para publicar online
        </h3>
        <p className="mt-1">
          A plataforma <strong>echpro ei tv</strong> já funciona com servidor Node/Express e base de dados persistente em ficheiro JSON, além de incluir os ficheiros prontos para migração para <strong>Firebase Firestore</strong>.
        </p>
      </div>

      <ol className="space-y-4 list-decimal list-inside">
        <li>
          <strong>Definir credenciais de administrador:</strong> antes de publicar em produção, defina as variáveis <code className="font-mono text-xs bg-slate-100 dark:bg-navy-950 px-1.5 py-0.5 rounded">ADMIN_EMAIL</code>, <code className="font-mono text-xs bg-slate-100 dark:bg-navy-950 px-1.5 py-0.5 rounded">ADMIN_PASSWORD</code> e <code className="font-mono text-xs bg-slate-100 dark:bg-navy-950 px-1.5 py-0.5 rounded">SESSION_SECRET</code> no painel de variáveis de ambiente do seu alojamento.
        </li>
        <li>
          <strong>Definir o domínio público:</strong> configure <code className="font-mono text-xs bg-slate-100 dark:bg-navy-950 px-1.5 py-0.5 rounded">APP_URL</code> (ex.: <code className="font-mono text-xs">https://echproeitv.co.mz</code>) para que os cartões de partilha no Facebook, WhatsApp e X apresentem as miniaturas correctas de cada vídeo e notícia.
        </li>
        <li>
          <strong>Substituir conteúdo de exemplo:</strong> nos separadores <em>Reportagens</em>, <em>Notícias</em>, <em>Programação</em> e <em>Publicidade</em>, elimine ou edite os registos marcados como exemplo e insira as ligações reais do YouTube e Facebook.
        </li>
        <li>
          <strong>Ligar ao Firebase (opcional):</strong> o projecto inclui <code className="font-mono text-xs bg-slate-100 dark:bg-navy-950 px-1.5 py-0.5 rounded">firebase-blueprint.json</code> e <code className="font-mono text-xs bg-slate-100 dark:bg-navy-950 px-1.5 py-0.5 rounded">firestore.rules</code>. Crie um projecto em Firebase Console, active Firestore e Authentication (Google/E-mail), aplique as regras de segurança e preencha as variáveis <code className="font-mono text-xs">VITE_FIREBASE_*</code> do ficheiro <code className="font-mono text-xs">.env.example</code>.
        </li>
        <li>
          <strong>Publicação:</strong> execute <code className="font-mono text-xs bg-slate-100 dark:bg-navy-950 px-1.5 py-0.5 rounded">npm run build</code> seguido de <code className="font-mono text-xs bg-slate-100 dark:bg-navy-950 px-1.5 py-0.5 rounded">npm start</code> num serviço compatível com Node.js (como Cloud Run, Render ou Railway).
        </li>
      </ol>

      <div className="pt-4 border-t border-slate-200 dark:border-slate-800 flex flex-wrap gap-3 text-xs">
        <a
          href="https://console.firebase.google.com/"
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center gap-1 px-3 py-2 rounded border border-slate-300 dark:border-slate-700 font-semibold hover:bg-slate-100 dark:hover:bg-navy-800"
        >
          <span>Firebase Console</span>
          <ExternalLink className="w-3.5 h-3.5" />
        </a>
        <a
          href="https://supabase.com/dashboard"
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center gap-1 px-3 py-2 rounded border border-slate-300 dark:border-slate-700 font-semibold hover:bg-slate-100 dark:hover:bg-navy-800"
        >
          <span>Supabase Dashboard</span>
          <ExternalLink className="w-3.5 h-3.5" />
        </a>
      </div>
    </div>
  );
}
