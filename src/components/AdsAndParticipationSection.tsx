import { useEffect, useState, type FormEvent } from 'react';
import { CheckCircle2, Megaphone, MessageCircle, RefreshCw, Send } from 'lucide-react';
import { buildSafeHref } from '../lib/videoEmbed';
import type { AdSlot, MessageType } from '../types/tv';
import { MediaImage } from './MediaImage';

interface AdsAndParticipationSectionProps {
  ads: AdSlot[];
}

interface ChallengeData {
  question: string;
  token: string;
}

const WHATSAPP_NUMBER = '258827473434';

export function AdsAndParticipationSection({ ads }: AdsAndParticipationSectionProps) {
  const [type, setType] = useState<MessageType>('Sugestão');
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState('');
  const [location, setLocation] = useState('');
  const [message, setMessage] = useState('');
  const [website, setWebsite] = useState(''); // Honeypot anti-spam
  const [challenge, setChallenge] = useState<ChallengeData | null>(null);
  const [challengeAnswer, setChallengeAnswer] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [feedback, setFeedback] = useState<{ kind: 'success' | 'error'; text: string } | null>(null);

  async function loadChallenge() {
    try {
      const res = await fetch('/api/challenge');
      if (!res.ok) return;
      const data = (await res.json()) as ChallengeData;
      setChallenge(data);
      setChallengeAnswer('');
    } catch {
      // Silencioso em offline temporário
    }
  }

  useEffect(() => {
    void loadChallenge();
  }, []);

  useEffect(() => {
    ads.forEach((ad) => {
      const key = `echpro-ad-imp-${ad.id}`;
      try {
        if (sessionStorage.getItem(key)) return;
        sessionStorage.setItem(key, '1');
      } catch {
        // Ignorar se sessionStorage falhar
      }
      void fetch(`/api/public/ads/${encodeURIComponent(ad.id)}/impression`, {
        method: 'POST',
      }).catch(() => undefined);
    });
  }, [ads]);

  function trackAdClick(adId: string) {
    void fetch(`/api/public/ads/${encodeURIComponent(adId)}/click`, {
      method: 'POST',
      keepalive: true,
    }).catch(() => undefined);
  }

  function jumpToAdvertise() {
    setType('Publicidade');
    const target = document.getElementById('participacao');
    target?.scrollIntoView({ behavior: 'smooth' });
  }

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setFeedback(null);

    if (!challenge) {
      setFeedback({ kind: 'error', text: 'A carregar verificação anti-spam. Tente novamente.' });
      void loadChallenge();
      return;
    }

    setSubmitting(true);
    try {
      const res = await fetch('/api/messages', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          type,
          name,
          phone,
          email,
          location,
          message,
          website,
          challengeToken: challenge.token,
          challengeAnswer,
        }),
      });
      const data = (await res.json()) as { error?: string };
      if (!res.ok) {
        setFeedback({ kind: 'error', text: data.error || 'Não foi possível enviar a mensagem.' });
        void loadChallenge();
        return;
      }

      setFeedback({
        kind: 'success',
        text: 'Mensagem recebida com sucesso. A redacção da echpro ei tv agradece a sua participação.',
      });
      setName('');
      setPhone('');
      setEmail('');
      setLocation('');
      setMessage('');
      setWebsite('');
      void loadChallenge();
    } catch {
      setFeedback({ kind: 'error', text: 'Erro de ligação. Verifique a sua internet e tente novamente.' });
    } finally {
      setSubmitting(false);
    }
  }

  const whatsappDirectUrl = `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(
    'Olá echpro ei tv! Gostaria de falar com a redacção.'
  )}`;

  return (
    <>
      {/* 7. PUBLICIDADE */}
      <section id="publicidade" className="py-16 bg-slate-50 dark:bg-navy-950 border-b border-slate-200 dark:border-slate-800">
        <div className="max-w-7xl mx-auto px-4 sm:px-6">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-8">
            <div>
              <p className="text-xs font-semibold uppercase tracking-wider text-red-600 dark:text-red-400">
                Espaço Comercial
              </p>
              <h2 className="font-display text-3xl sm:text-4xl font-bold text-navy-900 dark:text-white mt-1">
                Publicidade Local
              </h2>
            </div>

            <button
              type="button"
              onClick={jumpToAdvertise}
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded bg-red-600 hover:bg-red-700 text-white text-sm font-semibold transition-colors whitespace-nowrap self-start cursor-pointer"
            >
              <Megaphone className="w-4 h-4" aria-hidden="true" />
              <span>Anuncie connosco</span>
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {ads.map((ad) => (
              <div
                key={ad.id}
                className="rounded-lg overflow-hidden border border-slate-200 dark:border-slate-800 bg-white dark:bg-navy-900 flex flex-col sm:flex-row"
              >
                <div className="sm:w-44 aspect-[16/10] sm:aspect-auto shrink-0 bg-navy-950">
                  <MediaImage src={ad.imageUrl} alt={ad.advertiserName} className="w-full h-full object-cover" />
                </div>
                <div className="p-5 flex flex-col justify-between flex-1">
                  <div>
                    <div className="flex items-center gap-2 text-xs text-slate-500 dark:text-slate-400">
                      <span>Publicidade</span>
                      {ad.isSample && (
                        <>
                          <span aria-hidden="true">·</span>
                          <span className="italic">Exemplo</span>
                        </>
                      )}
                    </div>
                    <h3 className="mt-1 text-lg font-bold text-navy-900 dark:text-white">{ad.advertiserName}</h3>
                    <p className="text-sm font-medium text-red-600 dark:text-red-400 mt-0.5">{ad.tagline}</p>
                    <p className="text-xs text-slate-600 dark:text-slate-300 mt-2 leading-relaxed">{ad.description}</p>
                  </div>
                  <div className="mt-4 flex flex-wrap items-center gap-4 text-xs">
                    <span className="font-mono tabular-nums text-slate-700 dark:text-slate-200">
                      {ad.contactPhone}
                    </span>
                    <a
                      href={ad.targetUrl === '#participacao' ? '#participacao' : buildSafeHref(ad.targetUrl)}
                      target={ad.targetUrl === '#participacao' ? undefined : '_blank'}
                      rel={ad.targetUrl === '#participacao' ? undefined : 'noopener noreferrer'}
                      onClick={(e) => {
                        trackAdClick(ad.id);
                        if (ad.targetUrl === '#participacao') {
                          e.preventDefault();
                          jumpToAdvertise();
                        }
                      }}
                      className="font-semibold text-navy-900 dark:text-white underline hover:text-red-600 dark:hover:text-red-400"
                    >
                      Saber mais
                    </a>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 8. PARTICIPAÇÃO DO PÚBLICO */}
      <section id="participacao" className="py-16 bg-white dark:bg-navy-900 border-b border-slate-200 dark:border-slate-800">
        <div className="max-w-7xl mx-auto px-4 sm:px-6">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
            <div className="lg:col-span-5">
              <p className="text-xs font-semibold uppercase tracking-wider text-red-600 dark:text-red-400">
                Voz da Comunidade
              </p>
              <h2 className="font-display text-3xl sm:text-4xl font-bold text-navy-900 dark:text-white mt-1 [text-wrap:balance]">
                Participação do Público
              </h2>
              <p className="mt-4 text-sm sm:text-base text-slate-600 dark:text-slate-300 leading-relaxed">
                Tem uma denúncia, sugestão de reportagem, aviso comunitário ou pretende anunciar na echpro ei tv? Envie a sua mensagem directamente para a nossa redacção na Maxixe.
              </p>

              <div className="mt-8 p-6 rounded-lg bg-slate-50 dark:bg-navy-950 border border-slate-200 dark:border-slate-800 space-y-4">
                <div>
                  <h3 className="text-base font-bold text-navy-900 dark:text-white">Contacto rápido por WhatsApp</h3>
                  <p className="text-sm text-slate-600 dark:text-slate-300 mt-1">
                    Envie notas, fotos ou vídeos curtos directamente para o nosso WhatsApp da redacção.
                  </p>
                </div>
                <a
                  href={whatsappDirectUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center justify-center gap-2 w-full sm:w-auto px-5 py-3 rounded bg-emerald-700 hover:bg-emerald-800 text-white text-sm font-semibold transition-colors"
                >
                  <MessageCircle className="w-4 h-4" aria-hidden="true" />
                  <span>Enviar no WhatsApp (+258 827473434)</span>
                </a>
              </div>
            </div>

            <div className="lg:col-span-7">
              <form
                onSubmit={handleSubmit}
                className="p-6 sm:p-8 rounded-lg bg-slate-50 dark:bg-navy-950 border border-slate-200 dark:border-slate-800 space-y-5"
              >
                {/* Campo honeypot invisível para bots */}
                <div className="hidden" aria-hidden="true">
                  <label htmlFor="hp-website">Não preencher</label>
                  <input
                    id="hp-website"
                    type="text"
                    tabIndex={-1}
                    autoComplete="off"
                    value={website}
                    onChange={(e) => setWebsite(e.target.value)}
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold uppercase tracking-wider text-slate-600 dark:text-slate-400 mb-2">
                    Tipo de participação
                  </label>
                  <div className="flex flex-wrap gap-2">
                    {(['Denúncia', 'Sugestão', 'Aviso', 'Publicidade'] as MessageType[]).map((opt) => (
                      <button
                        key={opt}
                        type="button"
                        onClick={() => setType(opt)}
                        className={`px-4 py-2 text-xs font-semibold rounded transition-colors cursor-pointer ${
                          type === opt
                            ? 'bg-navy-900 text-white dark:bg-red-600 dark:text-white'
                            : 'bg-white dark:bg-navy-900 border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300'
                        }`}
                      >
                        {opt}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label htmlFor="msg-name" className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1.5">
                      Nome completo *
                    </label>
                    <input
                      id="msg-name"
                      type="text"
                      required
                      maxLength={120}
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      placeholder="Ex.: António Nhaca"
                      className="w-full px-3 py-2.5 text-sm rounded border border-slate-300 dark:border-slate-700 bg-white dark:bg-navy-900 text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-navy-900 dark:focus:ring-red-500"
                    />
                  </div>
                  <div>
                    <label htmlFor="msg-phone" className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1.5">
                      Telefone / WhatsApp
                    </label>
                    <input
                      id="msg-phone"
                      type="tel"
                      maxLength={40}
                      value={phone}
                      onChange={(e) => setPhone(e.target.value)}
                      placeholder="+258 84..."
                      className="w-full px-3 py-2.5 text-sm rounded border border-slate-300 dark:border-slate-700 bg-white dark:bg-navy-900 text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-navy-900 dark:focus:ring-red-500"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label htmlFor="msg-email" className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1.5">
                      E-mail (opcional)
                    </label>
                    <input
                      id="msg-email"
                      type="email"
                      maxLength={160}
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="seu@email.mz"
                      className="w-full px-3 py-2.5 text-sm rounded border border-slate-300 dark:border-slate-700 bg-white dark:bg-navy-900 text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-navy-900 dark:focus:ring-red-500"
                    />
                  </div>
                  <div>
                    <label htmlFor="msg-location" className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1.5">
                      Bairro / Distrito
                    </label>
                    <input
                      id="msg-location"
                      type="text"
                      maxLength={120}
                      value={location}
                      onChange={(e) => setLocation(e.target.value)}
                      placeholder="Ex.: Chambone, Maxixe"
                      className="w-full px-3 py-2.5 text-sm rounded border border-slate-300 dark:border-slate-700 bg-white dark:bg-navy-900 text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-navy-900 dark:focus:ring-red-500"
                    />
                  </div>
                </div>

                <div>
                  <label htmlFor="msg-body" className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1.5">
                    Mensagem *
                  </label>
                  <textarea
                    id="msg-body"
                    required
                    rows={4}
                    maxLength={2000}
                    value={message}
                    onChange={(e) => setMessage(e.target.value)}
                    placeholder="Descreva os factos, sugestão ou pedido com o máximo de clareza..."
                    className="w-full px-3 py-2.5 text-sm rounded border border-slate-300 dark:border-slate-700 bg-white dark:bg-navy-900 text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-navy-900 dark:focus:ring-red-500"
                  />
                </div>

                {/* Verificação anti-spam */}
                <div className="flex flex-col sm:flex-row sm:items-end gap-3 pt-2 border-t border-slate-200 dark:border-slate-800">
                  <div className="flex-1">
                    <label htmlFor="msg-captcha" className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1.5">
                      Verificação anti-spam: {challenge ? challenge.question : 'A carregar...'}
                    </label>
                    <div className="flex items-center gap-2">
                      <input
                        id="msg-captcha"
                        type="text"
                        inputMode="numeric"
                        required
                        maxLength={10}
                        value={challengeAnswer}
                        onChange={(e) => setChallengeAnswer(e.target.value)}
                        placeholder="Resposta"
                        className="w-32 px-3 py-2 text-sm font-mono rounded border border-slate-300 dark:border-slate-700 bg-white dark:bg-navy-900 text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-navy-900 dark:focus:ring-red-500"
                      />
                      <button
                        type="button"
                        onClick={() => void loadChallenge()}
                        className="p-2 rounded border border-slate-300 dark:border-slate-700 text-slate-600 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-navy-800 cursor-pointer"
                        aria-label="Gerar nova pergunta anti-spam"
                      >
                        <RefreshCw className="w-4 h-4" />
                      </button>
                    </div>
                  </div>

                  <button
                    type="submit"
                    disabled={submitting}
                    className="inline-flex items-center justify-center gap-2 px-6 py-2.5 rounded bg-navy-900 hover:bg-navy-800 dark:bg-red-600 dark:hover:bg-red-700 disabled:opacity-60 text-white text-sm font-semibold transition-colors whitespace-nowrap cursor-pointer"
                  >
                    <Send className="w-4 h-4" aria-hidden="true" />
                    <span>{submitting ? 'A enviar...' : 'Enviar mensagem'}</span>
                  </button>
                </div>

                {feedback && (
                  <div
                    role="status"
                    className={`p-3.5 rounded text-sm flex items-start gap-2.5 ${
                      feedback.kind === 'success'
                        ? 'bg-emerald-50 text-emerald-900 border border-emerald-200 dark:bg-emerald-950/40 dark:text-emerald-200 dark:border-emerald-800'
                        : 'bg-red-50 text-red-900 border border-red-200 dark:bg-red-950/40 dark:text-red-200 dark:border-red-800'
                    }`}
                  >
                    {feedback.kind === 'success' && <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5" />}
                    <span>{feedback.text}</span>
                  </div>
                )}
              </form>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
