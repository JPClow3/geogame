import React, { useState } from 'react';
import { getCountryFlagUrl, getCountryEmoji } from '../../utils/flags';

interface FlagProps {
  countryId: string;
  countryName?: string;
  size?: 'xs' | 'sm' | 'md' | 'lg' | 'xl';
  className?: string;
  showFallbackEmoji?: boolean;
}

export const Flag: React.FC<FlagProps> = ({
  countryId,
  countryName,
  size = 'md',
  className = '',
  showFallbackEmoji = true,
}) => {
  const [hasError, setHasError] = useState(false);

  const sizeMap = {
    xs: { width: 'w-4', height: 'h-3', px: '20', text: 'text-xs' },
    sm: { width: 'w-5', height: 'h-3.5', px: '20', text: 'text-sm' },
    md: { width: 'w-6', height: 'h-4.5', px: '40', text: 'text-base' },
    lg: { width: 'w-8', height: 'h-6', px: '40', text: 'text-xl' },
    xl: { width: 'w-12', height: 'h-8', px: '80', text: 'text-3xl' },
  };

  const currentSize = sizeMap[size] || sizeMap.md;
  const flagUrl = getCountryFlagUrl(countryId, currentSize.px as any);

  if (!flagUrl || hasError) {
    if (showFallbackEmoji) {
      return (
        <span
          className={`inline-block ${currentSize.text} select-none leading-none ${className}`}
          title={countryName || countryId}
          role="img"
          aria-label={countryName || countryId}
        >
          {getCountryEmoji(countryId)}
        </span>
      );
    }
    return (
      <span
        className={`inline-flex items-center justify-center font-mono font-bold text-[9px] uppercase bg-slate-800 text-slate-300 rounded border border-slate-700 ${currentSize.width} ${currentSize.height} ${className}`}
        title={countryName || countryId}
      >
        {countryId?.slice(0, 2)}
      </span>
    );
  }

  return (
    <img
      src={flagUrl}
      alt={countryName ? `Bandeira de ${countryName}` : `Bandeira (${countryId})`}
      title={countryName || countryId}
      onError={() => setHasError(true)}
      loading="lazy"
      className={`inline-block object-cover rounded-[2px] shadow-sm border border-black/20 ${currentSize.width} ${currentSize.height} ${className}`}
    />
  );
};
