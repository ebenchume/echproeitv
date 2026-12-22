import { Play } from 'lucide-react';

interface BrandLogoProps {
  onClick?: () => void;
  inverted?: boolean;
}

export function BrandLogo({ onClick, inverted = false }: BrandLogoProps) {
  return (
    <a
      href="#inicio"
      onClick={(e) => {
        if (onClick) {
          e.preventDefault();
          onClick();
        }
      }}
      className="inline-flex items-center gap-2 whitespace-nowrap shrink-0 focus:outline-none focus-visible:ring-2 focus-visible:ring-red-600 rounded"
      aria-label="echpro ei tv — Início"
    >
      <span className="inline-flex items-center justify-center w-8 h-7 rounded bg-red-600 text-white shrink-0">
        <Play className="w-4 h-4 fill-current ml-0.5" aria-hidden="true" />
      </span>
      <span
        className={`font-display text-2xl font-extrabold tracking-tight leading-none ${
          inverted ? 'text-white' : 'text-navy-900 dark:text-white'
        }`}
      >
        echpro ei <span className="text-red-600 dark:text-red-500">tv</span>
      </span>
    </a>
  );
}
