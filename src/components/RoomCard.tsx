import { Lock, Mic2, Users } from 'lucide-react';
import type { Copy } from '../i18n';
import type { Room } from '../types';
import { ROOM_THEMES } from '../lib/constants';
import { Avatar } from './Avatar';

interface RoomCardProps {
  room: Room;
  copy: Copy;
  onJoin: (room: Room) => void;
}

export function RoomCard({ room, copy, onJoin }: RoomCardProps) {
  const theme = ROOM_THEMES[room.theme] || ROOM_THEMES.royal;

  return (
    <button
      type="button"
      onClick={() => onJoin(room)}
      className="group text-left w-full bg-white border border-[#E8E3F2] hover:border-violet-400 rounded-2xl overflow-hidden transition-all duration-150 cursor-pointer flex flex-col shadow-xs hover:shadow-md focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-violet-600"
    >
      <div className={`${theme.cardClass} p-4 text-white flex items-start justify-between gap-3 min-h-[104px]`}>
        <div className="min-w-0 flex-1">
          <div className="flex items-center gap-1.5 text-[11px] font-medium text-white/85 mb-1.5">
            {room.isPrivate && <Lock className="w-3 h-3 shrink-0" />}
            <span className="truncate">{copy.categories[room.category] || room.category}</span>
            <span aria-hidden="true">·</span>
            <span className="shrink-0">{room.isPrivate ? copy.privateRoom : copy.publicRoom}</span>
          </div>
          <h3 className="font-display text-base font-bold leading-snug line-clamp-2 text-white">
            {room.title}
          </h3>
        </div>
        <div className="flex items-center gap-1 text-xs font-mono tabular-nums text-white/95 shrink-0 pt-0.5">
          <Users className="w-3.5 h-3.5" />
          <span>{room.listenerCount}</span>
        </div>
      </div>

      <div className="p-4 flex items-center justify-between gap-3 mt-auto">
        <div className="flex items-center gap-2.5 min-w-0">
          <Avatar src={room.ownerPhoto} name={room.ownerName} size="sm" vipTier={room.ownerVipTier} isOfficial={room.ownerOfficial} />
          <div className="min-w-0">
            <p className="text-sm font-semibold text-[#1E1433] truncate">{room.ownerName}</p>
            <p className="text-xs text-[#6D5F8A] flex items-center gap-1.5">
              <span className="font-mono">{room.ownerUniqueId}</span>
              <span aria-hidden="true">·</span>
              <span className="inline-flex items-center gap-0.5 tabular-nums">
                <Mic2 className="w-3 h-3 text-violet-600" />
                {room.maxSeats}
              </span>
            </p>
          </div>
        </div>
        <span className="text-xs font-semibold text-violet-700 group-hover:translate-x-0.5 transition-transform whitespace-nowrap shrink-0">
          {copy.joinRoom} →
        </span>
      </div>
    </button>
  );
}
