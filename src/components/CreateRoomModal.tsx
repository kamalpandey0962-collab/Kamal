import { useState } from 'react';
import { Globe, Lock, X } from 'lucide-react';
import type { Copy } from '../i18n';
import type { Language, RoomCategory, RoomTheme } from '../types';
import { ROOM_CATEGORIES, ROOM_THEMES } from '../lib/constants';
import { SCHEMA_LIMITS } from '../lib/firebase';

interface CreateRoomModalProps {
  copy: Copy;
  lang: Language;
  onClose: () => void;
  onSubmit: (data: {
    title: string;
    category: RoomCategory;
    theme: RoomTheme;
    isPrivate: boolean;
    accessCode: string;
    maxSeats: 4 | 6 | 8;
    announcement: string;
  }) => Promise<void>;
}

export function CreateRoomModal({ copy, lang, onClose, onSubmit }: CreateRoomModalProps) {
  const [title, setTitle] = useState('');
  const [category, setCategory] = useState<RoomCategory>('Truth & Dare');
  const [theme, setTheme] = useState<RoomTheme>('royal');
  const [isPrivate, setIsPrivate] = useState(false);
  const [accessCode, setAccessCode] = useState('1234');
  const [maxSeats, setMaxSeats] = useState<4 | 6 | 8>(8);
  const [announcement, setAnnouncement] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (title.trim().length < 2) {
      setError(lang === 'hi' ? 'कम से कम 2 अक्षरों का रूम नाम लिखें।' : 'Enter a room name of at least 2 characters.');
      return;
    }
    if (isPrivate && !/^\d{4}$/.test(accessCode.trim())) {
      setError(lang === 'hi' ? '4 अंकों का पासकोड लिखें।' : 'Enter a 4-digit passcode for private rooms.');
      return;
    }
    setBusy(true);
    setError('');
    try {
      await onSubmit({
        title: title.trim(),
        category,
        theme,
        isPrivate,
        accessCode: accessCode.trim(),
        maxSeats,
        announcement: announcement.trim(),
      });
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to create room.');
      setBusy(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/50 backdrop-blur-xs p-0 sm:p-4">
      <div className="w-full sm:max-w-lg bg-white rounded-t-3xl sm:rounded-3xl max-h-[92vh] overflow-y-auto shadow-xl">
        <div className="sticky top-0 bg-white border-b border-[#EDE9FE] px-6 py-4 flex items-center justify-between">
          <h2 className="font-display text-lg font-bold text-[#1E1433]">{copy.createRoom}</h2>
          <button
            type="button"
            onClick={onClose}
            aria-label={copy.close}
            className="min-w-[40px] min-h-[40px] rounded-xl flex items-center justify-center text-[#5B4F73] hover:bg-[#F5F3FF] cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-5">
          <div>
            <label className="block text-xs font-semibold text-[#3B2E58] mb-1.5">{copy.roomTitleLabel}</label>
            <input
              type="text"
              maxLength={SCHEMA_LIMITS.ROOM_TITLE_MAX}
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder={lang === 'hi' ? 'जैसे: रात की गपशप और शायरी' : 'e.g., Midnight Chai & Truth or Dare'}
              required
              className="w-full min-h-[44px] px-4 rounded-xl border border-[#DDD6FE] bg-[#FAF9FC] text-sm"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-[#3B2E58] mb-1.5">{copy.categoryLabel}</label>
              <select
                value={category}
                onChange={(e) => setCategory(e.target.value as RoomCategory)}
                className="w-full min-h-[44px] px-3 rounded-xl border border-[#DDD6FE] bg-[#FAF9FC] text-sm"
              >
                {ROOM_CATEGORIES.map((cat) => (
                  <option key={cat} value={cat}>{copy.categories[cat]}</option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-xs font-semibold text-[#3B2E58] mb-1.5">{copy.micSeatsLabel}</label>
              <div className="grid grid-cols-3 gap-1.5 p-1 bg-[#F3EFFA] rounded-xl">
                {([4, 6, 8] as const).map((cnt) => (
                  <button
                    key={cnt}
                    type="button"
                    onClick={() => setMaxSeats(cnt)}
                    className={`min-h-[36px] rounded-lg text-xs font-semibold tabular-nums cursor-pointer ${
                      maxSeats === cnt ? 'bg-white text-violet-800 shadow-sm' : 'text-[#5B4F73]'
                    }`}
                  >
                    {cnt}
                  </button>
                ))}
              </div>
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-[#3B2E58] mb-1.5">{copy.privacyLabel}</label>
            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={() => setIsPrivate(false)}
                className={`min-h-[44px] px-3 rounded-xl border text-xs font-semibold flex items-center justify-center gap-2 cursor-pointer ${
                  !isPrivate ? 'border-violet-600 bg-violet-50 text-violet-800' : 'border-[#E8E3F2] text-[#5B4F73]'
                }`}
              >
                <Globe className="w-4 h-4" />
                {copy.publicRoom}
              </button>
              <button
                type="button"
                onClick={() => setIsPrivate(true)}
                className={`min-h-[44px] px-3 rounded-xl border text-xs font-semibold flex items-center justify-center gap-2 cursor-pointer ${
                  isPrivate ? 'border-violet-600 bg-violet-50 text-violet-800' : 'border-[#E8E3F2] text-[#5B4F73]'
                }`}
              >
                <Lock className="w-4 h-4" />
                {copy.privateRoom}
              </button>
            </div>
            {isPrivate && (
              <div className="mt-3">
                <label className="block text-xs font-semibold text-[#3B2E58] mb-1">{copy.accessCodeLabel}</label>
                <input
                  type="text"
                  inputMode="numeric"
                  maxLength={4}
                  value={accessCode}
                  onChange={(e) => setAccessCode(e.target.value.replace(/\D/g, '').slice(0, 4))}
                  className="w-full min-h-[42px] px-4 rounded-xl border border-[#DDD6FE] bg-[#FAF9FC] text-sm font-mono tracking-widest"
                />
              </div>
            )}
          </div>

          <div>
            <label className="block text-xs font-semibold text-[#3B2E58] mb-2">{copy.backgroundTheme}</label>
            <div className="grid grid-cols-3 gap-2">
              {(Object.keys(ROOM_THEMES) as RoomTheme[]).map((key) => {
                const t = ROOM_THEMES[key];
                return (
                  <button
                    key={key}
                    type="button"
                    onClick={() => setTheme(key)}
                    className={`rounded-xl p-1 border-2 cursor-pointer ${
                      theme === key ? 'border-violet-700' : 'border-transparent'
                    }`}
                  >
                    <div className={`h-11 rounded-lg bg-gradient-to-br ${t.swatchClass} flex items-end p-2`}>
                      <span className="text-[10px] font-semibold text-white truncate">
                        {lang === 'hi' ? t.nameHi : t.name}
                      </span>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-[#3B2E58] mb-1.5">{copy.announcementLabel}</label>
            <input
              type="text"
              maxLength={SCHEMA_LIMITS.ROOM_ANNOUNCEMENT_MAX}
              value={announcement}
              onChange={(e) => setAnnouncement(e.target.value)}
              placeholder={lang === 'hi' ? 'रूम के लिए स्वागत संदेश...' : 'Welcome message for speakers & listeners...'}
              className="w-full min-h-[44px] px-4 rounded-xl border border-[#DDD6FE] bg-[#FAF9FC] text-sm"
            />
          </div>

          <p className="text-xs text-[#6D5F8A] bg-[#F5F3FF] rounded-xl px-3.5 py-2.5">{copy.noKickPolicy}</p>

          {error && <p className="text-xs text-rose-700 bg-rose-50 border border-rose-200 rounded-xl p-3">{error}</p>}

          <div className="flex items-center justify-end gap-2.5 pt-2">
            <button type="button" onClick={onClose} className="min-h-[44px] px-4 rounded-xl text-sm font-semibold text-[#5B4F73] hover:bg-[#F5F3FF] cursor-pointer">
              {copy.cancel}
            </button>
            <button type="submit" disabled={busy} className="min-h-[44px] px-6 rounded-xl bg-violet-700 hover:bg-violet-800 disabled:opacity-60 text-white text-sm font-semibold cursor-pointer">
              {busy ? copy.loading : copy.create}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
