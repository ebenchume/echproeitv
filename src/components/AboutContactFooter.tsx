import { useState } from 'react';
import { Mail, MapPin, MessageCircle, Phone, ShieldCheck, SignalLow } from 'lucide-react';
import { useDataSaver } from '../context/DataSaverContext';
import { BrandLogo } from './BrandLogo';
import { MediaImage } from './MediaImage';
import { PWAInstallButton } from './PWAInstallButton';

interface AboutContactFooterProps {
  onOpenAdmin: () => void;
}

const TEAM_MEMBERS = [
  {
    name: 'Direcção Geral (Exemplo)',
    role: 'Coordenação Editorial e Estratégia',
    bio: 'Lidera a linha editorial da echpro ei tv na cidade da Maxixe.',
  },
  {
    name: 'Editor de Informação (Exemplo)',
    role: 'Jornalismo e Reportagem',
    bio: 'Supervisiona as coberturas diárias em toda a província de Inhambane.',
  },
  {
    name: 'Realização Técnica (Exemplo)',
    role: 'Transmissões em Directo e Vídeo',
    bio: 'Assegura a qualidade das emissões no YouTube Live e Facebook Live.',
  },
  {
    name: 'Comunidade & Digital (Exemplo)',
    role: 'Redes Sociais e Participação',
    bio: 'Gere a escuta activa junto dos telespectadores e anunciantes locais.',
  },
];

export function AboutContactFooter({ onOpenAdmin }: AboutContactFooterProps) {
  const { dataSaver } = useDataSaver();
  const [mapLoaded, setMapLoaded] = useState(false);

  return (
    <>
      {/* 9. SOBRE */}
      <section id="sobre" className="py-16 bg-slate-50 dark:bg-navy-950 border-b border-slate-200 dark:border-slate-800">
        <div className="max-w-7xl mx-auto px-4 sm:px-6">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-stretch">
            <div className="lg:col-span-6 flex flex-col justify-between">
              <div>
                <p className="text-xs font-semibold uppercase tracking-wider text-red-600 dark:text-red-400">
                  Quem Somos
                </p>
                <h2 className="font-display text-3xl sm:text-4xl font-bold text-navy-900 dark:text-white mt-1 [text-wrap:balance]">
                  Sobre a echpro ei tv
                </h2>
                <p className="mt-4 text-base text-slate-700 dark:text-slate-300 leading-relaxed">
                  A <strong>echpro ei tv</strong> é uma plataforma de televisão digital sediada na cidade da Maxixe, província de Inhambane, Moçambique. Nascemos com o propósito de levar informação local rigorosa, reportagens comunitárias e conteúdo educativo directamente para o telemóvel e computador de cada cidadão.
                </p>
              </div>

              <div className="mt-8 grid grid-cols-1 sm:grid-cols-2 gap-6 pt-6 border-t border-slate-200 dark:border-slate-800">
                <div>
                  <h3 className="text-sm font-bold uppercase tracking-wider text-navy-900 dark:text-white">
                    Missão
                  </h3>
                  <p className="mt-2 text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
                    Informar com imparcialidade, dar voz às comunidades de Maxixe e Inhambane e valorizar iniciativas locais que promovem o desenvolvimento.
                  </p>
                </div>
                <div>
                  <h3 className="text-sm font-bold uppercase tracking-wider text-navy-900 dark:text-white">
                    Visão
                  </h3>
                  <p className="mt-2 text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
                    Ser a televisão digital de referência na região sul de Moçambique, reconhecida pela credibilidade, proximidade e leveza tecnológica.
                  </p>
                </div>
              </div>
            </div>

            <div className="lg:col-span-6">
              <div className="aspect-[16/10] lg:aspect-auto lg:h-full rounded-lg overflow-hidden border border-slate-200 dark:border-slate-800 bg-navy-950">
                <MediaImage
                  src="/src/assets/images/hero_broadcast_studio_1797946882957.jpg"
                  alt="Estúdio digital echpro ei tv"
                  className="w-full h-full object-cover"
                />
              </div>
            </div>
          </div>

          <div className="mt-12 pt-10 border-t border-slate-200 dark:border-slate-800">
            <h3 className="font-display text-2xl font-bold text-navy-900 dark:text-white mb-6">
              Equipa (substituir pelos nomes reais)
            </h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
              {TEAM_MEMBERS.map((member) => (
                <div key={member.name} className="pb-4 border-b border-slate-200 dark:border-slate-800">
                  <p className="text-base font-bold text-navy-900 dark:text-white">{member.name}</p>
                  <p className="text-xs font-semibold text-red-600 dark:text-red-400 mt-0.5">{member.role}</p>
                  <p className="text-sm text-slate-600 dark:text-slate-300 mt-2 leading-relaxed">{member.bio}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* 10. CONTACTOS */}
      <section id="contactos" className="py-16 bg-white dark:bg-navy-900 border-b border-slate-200 dark:border-slate-800">
        <div className="max-w-7xl mx-auto px-4 sm:px-6">
          <div className="mb-8">
            <p className="text-xs font-semibold uppercase tracking-wider text-red-600 dark:text-red-400">
              Onde Estamos
            </p>
            <h2 className="font-display text-3xl sm:text-4xl font-bold text-navy-900 dark:text-white mt-1">
              Contactos
            </h2>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-stretch">
            <div className="lg:col-span-5 flex flex-col justify-between gap-6">
              <div className="space-y-5">
                <div className="flex items-start gap-3">
                  <MapPin className="w-5 h-5 text-red-600 shrink-0 mt-0.5" aria-hidden="true" />
                  <div>
                    <p className="text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                      Endereço
                    </p>
                    <p className="text-base font-medium text-navy-900 dark:text-white mt-0.5">
                      Cidade da Maxixe, Província de Inhambane, Moçambique
                    </p>
                  </div>
                </div>

                <div className="flex items-start gap-3">
                  <Phone className="w-5 h-5 text-red-600 shrink-0 mt-0.5" aria-hidden="true" />
                  <div>
                    <p className="text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                      Telefone e WhatsApp
                    </p>
                    <a
                      href="tel:+258827473434"
                      className="text-base font-mono font-medium tabular-nums text-navy-900 dark:text-white hover:underline mt-0.5 inline-block"
                    >
                      +258 827473434
                    </a>
                    <a
                      href="https://wa.me/258827473434"
                      target="_blank"
                      rel="noopener noreferrer"
                      className="ml-3 inline-flex items-center gap-1 text-xs font-semibold text-emerald-700 dark:text-emerald-400 hover:underline"
                    >
                      <MessageCircle className="w-3.5 h-3.5" aria-hidden="true" />
                      Abrir WhatsApp
                    </a>
                  </div>
                </div>

                <div className="flex items-start gap-3">
                  <Mail className="w-5 h-5 text-red-600 shrink-0 mt-0.5" aria-hidden="true" />
                  <div>
                    <p className="text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                      E-mail
                    </p>
                    <a
                      href="mailto:ebenchume@sapo.mz"
                      className="text-base font-medium text-navy-900 dark:text-white hover:underline mt-0.5 inline-block"
                    >
                      ebenchume@sapo.mz
                    </a>
                  </div>
                </div>
              </div>

              <div className="pt-6 border-t border-slate-200 dark:border-slate-800">
                <p className="text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400 mb-3">
                  Redes Sociais
                </p>
                <div className="flex flex-wrap gap-2.5">
                  {[
                    { label: 'Facebook', href: 'https://www.facebook.com/' },
                    { label: 'YouTube', href: 'https://www.youtube.com/' },
                    { label: 'Instagram', href: 'https://www.instagram.com/' },
                    { label: 'TikTok', href: 'https://www.tiktok.com/' },
                  ].map((social) => (
                    <a
                      key={social.label}
                      href={social.href}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="px-4 py-2 text-xs font-semibold rounded border border-slate-200 dark:border-slate-700 text-navy-900 dark:text-slate-100 hover:bg-navy-900 hover:text-white dark:hover:bg-red-600 dark:hover:border-red-600 transition-colors"
                    >
                      {social.label}
                    </a>
                  ))}
                </div>
                <p className="mt-2 text-xs text-slate-500 dark:text-slate-400 italic">
                  Substitua as ligações das redes sociais pelos endereços oficiais da echpro ei tv.
                </p>
              </div>
            </div>

            <div className="lg:col-span-7">
              <div className="h-80 lg:h-full min-h-[300px] w-full rounded-lg overflow-hidden border border-slate-200 dark:border-slate-700 bg-slate-100 dark:bg-navy-950">
                {dataSaver && !mapLoaded ? (
                  <div className="h-full w-full flex flex-col items-center justify-center p-6 text-center bg-navy-900/5 dark:bg-navy-950">
                    <SignalLow className="w-8 h-8 text-emerald-600 dark:text-emerald-400 mb-2" aria-hidden="true" />
                    <p className="text-sm font-bold text-navy-900 dark:text-white">
                      Cidade da Maxixe, Inhambane
                    </p>
                    <p className="text-xs text-slate-600 dark:text-slate-400 font-mono mt-1">
                      -23.8626, 35.3490
                    </p>
                    <button
                      type="button"
                      onClick={() => setMapLoaded(true)}
                      className="mt-4 px-4 py-2 rounded bg-navy-900 dark:bg-red-600 text-white text-xs font-semibold cursor-pointer"
                    >
                      Carregar mapa interactivo
                    </button>
                  </div>
                ) : (
                  <iframe
                    title="Mapa da cidade da Maxixe, província de Inhambane, Moçambique"
                    src="https://www.openstreetmap.org/export/embed.html?bbox=35.3100%2C-23.8900%2C35.3900%2C-23.8350&layer=mapnik&marker=-23.8626%2C35.3490"
                    className="w-full h-full border-0"
                    loading="lazy"
                    referrerPolicy="no-referrer-when-downgrade"
                  />
                )}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 11. RODAPÉ */}
      <footer className="bg-navy-900 text-slate-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-10 flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
          <div className="space-y-2">
            <BrandLogo inverted />
            <p className="text-xs text-slate-300">
              Maxixe, Província de Inhambane, Moçambique · +258 827473434 · ebenchume@sapo.mz
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-5 text-xs">
            <a href="#em-directo" className="hover:text-white transition-colors">Em Directo</a>
            <a href="#reportagens" className="hover:text-white transition-colors">Reportagens</a>
            <a href="#noticias" className="hover:text-white transition-colors">Notícias</a>
            <a href="#programacao" className="hover:text-white transition-colors">Programação</a>
            <PWAInstallButton compact inverted />
            <button
              type="button"
              onClick={onOpenAdmin}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded border border-white/20 hover:bg-white/10 text-white font-semibold transition-colors cursor-pointer"
            >
              <ShieldCheck className="w-3.5 h-3.5 text-red-400" aria-hidden="true" />
              <span>Administração</span>
            </button>
          </div>
        </div>
        <div className="border-t border-white/10 py-4 text-center text-xs text-slate-400 px-4">
          © echpro, ei. Todos os direitos reservados
        </div>
      </footer>
    </>
  );
}
