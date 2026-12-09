import React from 'react';

interface PortivaLogoProps {
  label?: string;
  size?: 'sm' | 'md' | 'lg';
  markOnly?: boolean;
  className?: string;
}

/**
 * Portiva — The Open Folio Frame Mark
 * Architectural cropped bracket forming an implied 'P' and folded folio corner.
 */
export function PortivaMark({
  className = 'w-6 h-6',
}: {
  className?: string;
}) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      aria-hidden="true"
      className={className}
    >
      {/* Architectural vertical spine & top folio frame */}
      <path
        d="M4 3H15.5L20 7.5V14.5H9.5V21H4V3Z"
        stroke="currentColor"
        strokeWidth="1.9"
        strokeLinejoin="miter"
      />
      {/* Inner aperture forming the architectural P */}
      <path
        d="M9.5 7.5H15V10.5H9.5V7.5Z"
        fill="currentColor"
        fillOpacity="0.14"
      />
      {/* Folded folio corner in Signal Vermilion */}
      <path
        d="M15.5 3V7.5H20L15.5 3Z"
        className="fill-[#C83E26] dark:fill-[#E65A41]"
      />
    </svg>
  );
}

export function PortivaLogo({
  label = 'Portiva',
  size = 'md',
  markOnly = false,
  className = '',
}: PortivaLogoProps) {
  const iconSize =
    size === 'sm' ? 'w-5 h-5' : size === 'lg' ? 'w-7 h-7' : 'w-6 h-6';
  const textSize =
    size === 'sm' ? 'text-base' : size === 'lg' ? 'text-xl' : 'text-lg';

  return (
    <span
      className={`inline-flex items-center gap-2.5 text-[#141518] dark:text-[#F5F3EE] whitespace-nowrap shrink-0 select-none ${className}`}
    >
      <PortivaMark className={`${iconSize} shrink-0`} />
      {!markOnly && (
        <span className={`${textSize} font-extrabold tracking-tight leading-none`}>
          {label}
        </span>
      )}
    </span>
  );
}
