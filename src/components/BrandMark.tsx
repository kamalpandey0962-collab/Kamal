import { APP_LOGO_PATH } from '../lib/constants';

export function BrandMark({ size = 'md' }: { size?: 'sm' | 'md' }) {
  const dim = size === 'sm' ? 'w-9 h-9' : 'w-11 h-11';
  return (
    <div className={`${dim} rounded-2xl bg-gradient-to-br from-[#9333EA] via-[#7C3AED] to-[#4C1D95] flex items-center justify-center shadow-sm shrink-0`}>
      <svg viewBox="0 0 36 36" className={size === 'sm' ? 'w-5 h-5' : 'w-6 h-6'} fill="none" aria-hidden="true">
        <path
          d="M11 21c2.2-1.8 4.6-2.4 7-1.6 2.4-.8 4.8-.2 7 1.6l-1.5 5.4c-.4 1.3-1.6 2.1-3 2.1h-5c-1.4 0-2.6-.8-3-2.1L11 21Z"
          fill="#ffffff"
          fillOpacity="0.95"
        />
        <circle cx="18" cy="11.5" r="4.5" fill="#FDE68A" />
        <path d="M18 4v2M12.5 6.5l1.4 1.4M23.5 6.5l-1.4 1.4" stroke="#FDE68A" strokeWidth="1.8" strokeLinecap="round" />
      </svg>
    </div>
  );
}

export function BrandBannerImage() {
  return (
    <div className="rounded-2xl overflow-hidden bg-white border border-[#E8E3F2] p-3 shadow-sm">
      <img
        src={APP_LOGO_PATH}
        alt="Achat Lite - Truth & Dare, Chat"
        referrerPolicy="no-referrer"
        className="w-full h-auto rounded-xl object-contain"
      />
    </div>
  );
}
