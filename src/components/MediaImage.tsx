import { useState } from 'react';
import { Tv } from 'lucide-react';

interface MediaImageProps {
  src: string;
  alt: string;
  className?: string;
  loading?: 'lazy' | 'eager';
}

export function MediaImage({ src, alt, className = '', loading = 'lazy' }: MediaImageProps) {
  const [failed, setFailed] = useState(false);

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
