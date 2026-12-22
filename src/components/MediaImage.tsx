import { useState } from 'react';
import { Image as ImageIcon, Tv } from 'lucide-react';
import { useDataSaver } from '../context/DataSaverContext';

interface MediaImageProps {
  src: string;
  alt: string;
  className?: string;
  loading?: 'lazy' | 'eager';
  ignoreDataSaver?: boolean;
}

export function MediaImage({
  src,
  alt,
  className = '',
  loading = 'lazy',
  ignoreDataSaver = false,
}: MediaImageProps) {
  const [failed, setFailed] = useState(false);
  const [loadedOnDemand, setLoadedOnDemand] = useState(false);
  const { dataSaver } = useDataSaver();

  if (dataSaver && !ignoreDataSaver && !loadedOnDemand && src) {
    return (
      <div
        className={`bg-gradient-to-br from-navy-900 via-navy-800 to-slate-900 flex flex-col items-center justify-center text-white/85 p-3 text-center gap-1.5 ${className}`}
        role="img"
        aria-label={alt}
      >
        <ImageIcon className="w-5 h-5 opacity-70" aria-hidden="true" />
        <span className="text-[11px] font-medium line-clamp-2 max-w-[200px] leading-snug">
          {alt}
        </span>
        <span
          role="button"
          tabIndex={0}
          onClick={(e) => {
            e.preventDefault();
            e.stopPropagation();
            setLoadedOnDemand(true);
          }}
          onKeyDown={(e) => {
            if (e.key === 'Enter' || e.key === ' ') {
              e.preventDefault();
              e.stopPropagation();
              setLoadedOnDemand(true);
            }
          }}
          className="text-[10px] underline underline-offset-2 text-red-300 hover:text-white cursor-pointer"
        >
          Ver imagem
        </span>
      </div>
    );
  }

  if (!src || failed) {
    return (
      <div
        className={`bg-gradient-to-br from-navy-900 via-navy-800 to-slate-900 flex flex-col items-center justify-center text-white/80 p-4 text-center ${className}`}
        role="img"
        aria-label={alt}
      >
        <Tv className="w-8 h-8 mb-2 opacity-70" aria-hidden="true" />
        <span className="text-xs font-medium line-clamp-2 max-w-[200px]">{alt}</span>
      </div>
    );
  }

  return (
    <img
      src={src}
      alt={alt}
      loading={loading}
      referrerPolicy="no-referrer"
      onError={() => setFailed(true)}
      className={className}
    />
  );
}
