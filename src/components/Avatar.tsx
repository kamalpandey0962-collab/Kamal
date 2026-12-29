import { BadgeCheck, Crown } from 'lucide-react';
import type { VipTier } from '../types';
import { VIP_TIERS } from '../lib/constants';

interface AvatarProps {
  src?: string;
  name: string;
  size?: 'xs' | 'sm' | 'md' | 'lg' | 'xl';
  vipTier?: VipTier;
  isOfficial?: boolean;
  speaking?: boolean;
}

const SIZE_CLASSES: Record<NonNullable<AvatarProps['size']>, string> = {
  xs: 'w-7 h-7 text-[11px]',
  sm: 'w-9 h-9 text-xs',
  md: 'w-12 h-12 text-sm',
  lg: 'w-14 h-14 text-base',
  xl: 'w-20 h-20 text-2xl',
};

function getInitials(name: string): string {
  const parts = name.trim().split(/\s+/);
  if (parts.length >= 2) return `${parts[0][0]}${parts[1][0]}`.toUpperCase();
  return name.slice(0, 2).toUpperCase() || 'AL';
}

export function Avatar({ src, name, size = 'md', vipTier = 0, isOfficial = false, speaking = false }: AvatarProps) {
  const vipCfg = vipTier > 0 ? VIP_TIERS.find((v) => v.tier === vipTier) : null;

  return (
    <div className="relative inline-flex shrink-0 items-center justify-center">
      {speaking && (
        <span aria-hidden="true" className="absolute inset-0 rounded-full border-2 border-fuchsia-300 animate-speaking-ripple" />
      )}
      <div
        className={`${SIZE_CLASSES[size]} rounded-full overflow-hidden flex items-center justify-center font-display font-bold bg-gradient-to-br from-violet-600 to-purple-800 text-white select-none ${
          vipCfg ? vipCfg.ringClass : 'ring-1 ring-white/30'
        }`}
      >
        {src ? (
          <img
            src={src}
            alt={name}
            referrerPolicy="no-referrer"
            className="w-full h-full object-cover"
            onError={(e) => {
              (e.currentTarget as HTMLImageElement).style.display = 'none';
            }}
          />
        ) : (
          <span>{getInitials(name)}</span>
        )}
      </div>
      {isOfficial && (
        <span title="Official Verified" className="absolute -bottom-0.5 -right-0.5 w-4 h-4 rounded-full bg-white flex items-center justify-center shadow-sm">
          <BadgeCheck className="w-3.5 h-3.5 text-violet-700" />
        </span>
      )}
      {!isOfficial && vipTier === 3 && (
        <span title="Royal VIP" className="absolute -top-1 -right-1 w-4 h-4 rounded-full bg-purple-900 text-amber-300 flex items-center justify-center shadow-sm">
          <Crown className="w-2.5 h-2.5" />
        </span>
      )}
    </div>
  );
}

export function OfficialMark({ compact = false }: { compact?: boolean }) {
  return (
    <span className={`inline-flex items-center gap-1 font-semibold text-violet-700 ${compact ? 'text-[11px]' : 'text-xs'}`}>
      <BadgeCheck className={compact ? 'w-3.5 h-3.5' : 'w-4 h-4'} />
      <span>Official</span>
    </span>
  );
}
