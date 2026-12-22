import { useState } from 'react';
import { Menu, Moon, Radio, ShieldCheck, SignalLow, Sun, X } from 'lucide-react';
import { useDataSaver } from '../context/DataSaverContext';
import { BrandLogo } from './BrandLogo';
import { PWAInstallButton } from './PWAInstallButton';

interface HeaderProps {
  isLive: boolean;
  darkMode: boolean;
  onToggleDark: () => void;
  onOpenAdmin: () => void;
  onNavigateHome: () => void;
}

const NAV_ITEMS = [
  { href: '#inicio', label: 'Início' },
  { href: '#em-directo', label: 'Em Directo' },
  { href: '#reportagens', label: 'Reportagens' },
  { href: '#programacao', label: 'Programação' },
  { href: '#noticias', label: 'Notícias' },
  { href: '#sobre', label: 'Sobre' },
  { href: '#contactos', label: 'Contactos' },
];

export function Header({
  isLive,
  darkMode,
  onToggleDark,
  onOpenAdmin,
  onNavigateHome,
}: HeaderProps) {
  const [mobileOpen, setMobileOpen] = useState(false);
  const { dataSaver, toggleDataSaver } = useDataSaver();

  return (
    <header className="sticky top-0 z-40 w-full bg-white/95 dark:bg-navy-950/95 backdrop-blur-md border-b border-slate-200 dark:border-slate-800">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-4">
        <BrandLogo onClick={onNavigateHome} />

        <nav className="hidden lg:flex items-center gap-5 text-sm font-medium text-slate-700 dark:text-slate-200" aria-label="Menu principal">
          {NAV_ITEMS.map((item) => (
            <a
              key={item.href}
              href={item.href}
              className="whitespace-nowrap shrink-0 hover:text-navy-900 dark:hover:text-white underline-offset-4 hover:underline transition-colors"
            >
              {item.label}
            </a>
          ))}
        </nav>

        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={toggleDataSaver}
            aria-pressed={dataSaver}
            className={`inline-flex items-center justify-center w-9 h-9 rounded border transition-colors cursor-pointer ${
              dataSaver
                ? 'border-emerald-600 bg-emerald-600 text-white hover:bg-emerald-700'
                : 'border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800'
            }`}
            aria-label={dataSaver ? 'Desactivar poupança de dados' : 'Activar poupança de dados'}
            title={dataSaver ? 'Poupança de dados activa' : 'Poupança de dados'}
          >
            <SignalLow className="w-4 h-4" />
          </button>

          <button
            type="button"
            onClick={onToggleDark}
            className="inline-flex items-center justify-center w-9 h-9 rounded border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors cursor-pointer"
            aria-label={darkMode ? 'Mudar para modo claro' : 'Mudar para modo escuro'}
            title={darkMode ? 'Modo claro' : 'Modo escuro'}
          >
            {darkMode ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
          </button>

          <a
            href="#em-directo"
            className={`inline-flex items-center gap-1.5 px-3 sm:px-4 h-9 rounded text-xs font-bold tracking-wide uppercase whitespace-nowrap shrink-0 transition-colors ${
              isLive
                ? 'bg-red-600 text-white hover:bg-red-700'
                : 'bg-navy-900 text-white hover:bg-navy-800 dark:bg-slate-100 dark:text-navy-950 dark:hover:bg-white'
            }`}
          >
            <Radio
              className={`w-3.5 h-3.5 shrink-0 ${isLive ? 'animate-live-dot' : ''}`}
              aria-hidden="true"
            />
            <span>{isLive ? 'EM DIRECTO' : 'Ver Directo'}</span>
          </a>

          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            className="lg:hidden inline-flex items-center justify-center w-9 h-9 rounded border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 cursor-pointer"
            aria-label={mobileOpen ? 'Fechar menu' : 'Abrir menu'}
            aria-expanded={mobileOpen}
          >
            {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </div>

      {mobileOpen && (
        <div className="lg:hidden border-t border-slate-200 dark:border-slate-800 bg-white dark:bg-navy-950">
          <nav className="max-w-7xl mx-auto px-4 py-3 flex flex-col gap-1" aria-label="Menu móvel">
            {NAV_ITEMS.map((item) => (
              <a
                key={item.href}
                href={item.href}
                onClick={() => setMobileOpen(false)}
                className="py-2.5 px-2 text-sm font-medium text-slate-800 dark:text-slate-100 hover:bg-slate-100 dark:hover:bg-slate-800 rounded transition-colors"
              >
                {item.label}
              </a>
            ))}
            <div className="mt-2 pt-2 border-t border-slate-200 dark:border-slate-800 flex flex-wrap items-center justify-between gap-2 px-2">
              <button
                type="button"
                onClick={toggleDataSaver}
                className="text-xs font-semibold text-emerald-700 dark:text-emerald-400 cursor-pointer"
              >
                {dataSaver ? 'Poupança de dados: Activa' : 'Poupança de dados: Desactiva'}
              </button>
              <PWAInstallButton compact />
            </div>
            <button
              type="button"
              onClick={() => {
                setMobileOpen(false);
                onOpenAdmin();
              }}
              className="mt-1 py-2.5 px-2 flex items-center gap-2 text-sm font-semibold text-navy-900 dark:text-slate-200 border-t border-slate-200 dark:border-slate-800 text-left cursor-pointer"
            >
              <ShieldCheck className="w-4 h-4 text-red-600" aria-hidden="true" />
              <span>Painel de Administração</span>
            </button>
          </nav>
        </div>
      )}
    </header>
  );
}
