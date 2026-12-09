import React, { useState } from 'react';
import { Layers } from 'lucide-react';

interface StudioImageProps {
  src?: string;
  alt: string;
  className?: string;
  fallbackLabel?: string;
  accentColor?: string;
}

export function StudioImage({
  src,
  alt,
  className = '',
  fallbackLabel,
  accentColor = '#8366F2',
}: StudioImageProps) {
  const [failed, setFailed] = useState(false);

  if (!src || failed) {
    return (
      <div
        role="img"
        aria-label={alt}
        className={`flex flex-col items-center justify-center gap-2 bg-slate-100 dark:bg-slate-800/80 text-slate-500 dark:text-slate-400 select-none overflow-hidden ${className}`}
        style={{
          backgroundImage: `radial-gradient(circle at 20% 20%, ${accentColor}18, transparent 60%)`,
        }}
      >
        <Layers className="w-6 h-6 opacity-60" style={{ color: accentColor }} />
        {fallbackLabel && (
          <span className="text-xs font-medium px-3 text-center truncate max-w-full">
            {fallbackLabel}
          </span>
        )}
      </div>
    );
  }

  return (
    <img
      src={src}
      alt={alt}
      referrerPolicy="no-referrer"
      onError={() => setFailed(true)}
      className={className}
    />
  );
}
