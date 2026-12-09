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
  accentColor = '#C83E26',
}: StudioImageProps) {
  const [failed, setFailed] = useState(false);

  if (!src || failed) {
    return (
      <div
        role="img"
        aria-label={alt}
        className={`flex flex-col items-center justify-center gap-2 bg-[#F2EFE9] dark:bg-[#22252A] text-[#4B5058] dark:text-[#A3A6AE] select-none overflow-hidden ${className}`}
        style={{
          backgroundImage: `radial-gradient(circle at 20% 20%, ${accentColor}1A, transparent 60%)`,
        }}
      >
        <Layers className="w-6 h-6 opacity-70" style={{ color: accentColor }} />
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
      decoding="async"
      referrerPolicy="no-referrer"
      onError={() => setFailed(true)}
      className={className}
    />
  );
}
