import { useState } from 'react';
import { Download, Share, X } from 'lucide-react';
import { usePWAInstall } from '../hooks/usePWAInstall';

interface PWAInstallButtonProps {
  compact?: boolean;
  inverted?: boolean;
}

export function PWAInstallButton({ compact = false, inverted = false }: PWAInstallButtonProps) {
  const { isInstallable, isInstalled, isIOS, install } = usePWAInstall();
  const [showIOSGuide, setShowIOSGuide] = useState(false);

  if (isInstalled) return null;

  const baseClass = inverted
    ? 'border-white/25 text-white hover:bg-white/10'
    : 'border-slate-200 dark:border-slate-700 text-navy-900 dark:text-slate-100 hover:bg-slate-100 dark:hover:bg-navy-800';

  if (isInstallable) {
    return (
      <button
        type="button"
        onClick={() => void install()}
        className={`inline-flex items-center justify-center gap-1.5 rounded border px-3 py-1.5 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer ${baseClass}`}
        aria-label="Instalar aplicação echpro ei tv"
      >
        <Download className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
        <span>{compact ? 'Instalar' : 'Instalar App'}</span>
      </button>
    );
  }

  if (isIOS) {
    return (
      <>
        <button
          type="button"
          onClick={() => setShowIOSGuide(true)}
          className={`inline-flex items-center justify-center gap-1.5 rounded border px-3 py-1.5 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer ${baseClass}`}
        >
          <Download className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
          <span>{compact ? 'Instalar' : 'Instalar no iPhone'}</span>
        </button>

        {showIOSGuide && (
          <div
            className="fixed inset-0 z-50 bg-black/70 backdrop-blur-sm flex items-center justify-center p-4"
            role="dialog"
            aria-modal="true"
            aria-label="Instalar no iPhone ou iPad"
            onClick={() => setShowIOSGuide(false)}
          >
            <div
              className="w-full max-w-sm bg-white dark:bg-navy-900 border border-slate-200 dark:border-slate-700 rounded-lg p-6 shadow-xl text-left"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="flex items-center justify-between gap-2">
                <h3 className="font-display text-2xl font-bold text-navy-900 dark:text-white">
                  Instalar echpro ei tv
                </h3>
                <button
                  type="button"
                  onClick={() => setShowIOSGuide(false)}
                  className="p-1 rounded text-slate-500 hover:bg-slate-100 dark:hover:bg-navy-800 cursor-pointer"
                  aria-label="Fechar"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
              <ol className="mt-4 space-y-2.5 text-sm text-slate-700 dark:text-slate-300 leading-relaxed list-decimal list-inside">
                <li>
                  No Safari, toque no botão{' '}
                  <span className="inline-flex items-center gap-1 font-semibold text-navy-900 dark:text-white">
                    <Share className="w-3.5 h-3.5" aria-hidden="true" />
                    Partilhar
                  </span>
                  .
                </li>
                <li>
                  Deslize para baixo e escolha <strong>Adicionar ao Ecrã Principal</strong>.
                </li>
                <li>
                  Toque em <strong>Adicionar</strong> para abrir a TV como aplicação.
                </li>
              </ol>
              <button
                type="button"
                onClick={() => setShowIOSGuide(false)}
                className="mt-5 w-full py-2 rounded bg-navy-900 text-white dark:bg-red-600 text-xs font-semibold cursor-pointer"
              >
                Entendi
              </button>
            </div>
          </div>
        )}
      </>
    );
  }

  return null;
}
