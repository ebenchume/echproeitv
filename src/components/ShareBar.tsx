import { useState } from 'react';
import { Check, Copy, Share2 } from 'lucide-react';

interface ShareBarProps {
  title: string;
  url: string;
  compact?: boolean;
}

export function ShareBar({ title, url, compact = false }: ShareBarProps) {
  const [copied, setCopied] = useState(false);

  const encodedUrl = encodeURIComponent(url);
  const encodedText = encodeURIComponent(`${title} — echpro ei tv`);

  const facebookHref = `https://www.facebook.com/sharer/sharer.php?u=${encodedUrl}`;
  const whatsappHref = `https://wa.me/?text=${encodeURIComponent(`${title} — echpro ei tv ${url}`)}`;
  const xHref = `https://twitter.com/intent/tweet?text=${encodedText}&url=${encodedUrl}`;

  async function handleCopy() {
    try {
      await navigator.clipboard.writeText(url);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      const textarea = document.createElement('textarea');
      textarea.value = url;
      document.body.appendChild(textarea);
      textarea.select();
      document.execCommand('copy');
      document.body.removeChild(textarea);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    }
  }

  if (compact) {
    return (
      <div className="flex items-center gap-2 text-xs text-slate-600 dark:text-slate-400">
        <Share2 className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
        <a
          href={facebookHref}
          target="_blank"
          rel="noopener noreferrer"
          className="hover:text-navy-900 dark:hover:text-white underline-offset-2 hover:underline whitespace-nowrap"
          onClick={(e) => e.stopPropagation()}
        >
          Facebook
        </a>
        <span aria-hidden="true">·</span>
        <a
          href={whatsappHref}
          target="_blank"
          rel="noopener noreferrer"
          className="hover:text-navy-900 dark:hover:text-white underline-offset-2 hover:underline whitespace-nowrap"
          onClick={(e) => e.stopPropagation()}
        >
          WhatsApp
        </a>
        <span aria-hidden="true">·</span>
        <a
          href={xHref}
          target="_blank"
          rel="noopener noreferrer"
          className="hover:text-navy-900 dark:hover:text-white underline-offset-2 hover:underline whitespace-nowrap"
          onClick={(e) => e.stopPropagation()}
        >
          X
        </a>
        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            void handleCopy();
          }}
          className="ml-auto inline-flex items-center gap-1 hover:text-navy-900 dark:hover:text-white whitespace-nowrap cursor-pointer"
          aria-label="Copiar ligação"
        >
          {copied ? <Check className="w-3.5 h-3.5 text-emerald-600" /> : <Copy className="w-3.5 h-3.5" />}
          <span>{copied ? 'Copiado' : 'Ligação'}</span>
        </button>
      </div>
    );
  }

  return (
    <div className="flex flex-wrap items-center gap-2">
      <span className="text-xs font-medium text-slate-500 dark:text-slate-400 mr-1">Partilhar:</span>
      <a
        href={facebookHref}
        target="_blank"
        rel="noopener noreferrer"
        className="px-3 py-1.5 text-xs font-semibold rounded border border-slate-200 dark:border-slate-700 text-slate-800 dark:text-slate-200 hover:bg-navy-900 hover:text-white hover:border-navy-900 dark:hover:bg-white dark:hover:text-navy-900 transition-colors whitespace-nowrap"
      >
        Facebook
      </a>
      <a
        href={whatsappHref}
        target="_blank"
        rel="noopener noreferrer"
        className="px-3 py-1.5 text-xs font-semibold rounded border border-slate-200 dark:border-slate-700 text-slate-800 dark:text-slate-200 hover:bg-emerald-700 hover:text-white hover:border-emerald-700 transition-colors whitespace-nowrap"
      >
        WhatsApp
      </a>
      <a
        href={xHref}
        target="_blank"
        rel="noopener noreferrer"
        className="px-3 py-1.5 text-xs font-semibold rounded border border-slate-200 dark:border-slate-700 text-slate-800 dark:text-slate-200 hover:bg-slate-900 hover:text-white hover:border-slate-900 dark:hover:bg-slate-100 dark:hover:text-slate-900 transition-colors whitespace-nowrap"
      >
        X
      </a>
      <button
        type="button"
        onClick={() => void handleCopy()}
        className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold rounded border border-slate-200 dark:border-slate-700 text-slate-800 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors whitespace-nowrap cursor-pointer"
      >
        {copied ? <Check className="w-3.5 h-3.5 text-emerald-600" /> : <Copy className="w-3.5 h-3.5" />}
        <span>{copied ? 'Ligação copiada' : 'Copiar ligação'}</span>
      </button>
    </div>
  );
}
