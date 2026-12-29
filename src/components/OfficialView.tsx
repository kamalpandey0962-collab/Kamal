import { useEffect, useState } from 'react';
import { collection, limit, onSnapshot, query, where } from 'firebase/firestore';
import { BadgeCheck, CheckCircle2, Clock, ShieldCheck } from 'lucide-react';
import type { Copy } from '../i18n';
import type { Language, OfficialApplication, UserPublic } from '../types';
import { submitOfficialApplication } from '../lib/dataService';
import { db, handleFirestoreError, OperationType, SCHEMA_LIMITS } from '../lib/firebase';
import { Avatar, OfficialMark } from './Avatar';

interface OfficialViewProps {
  user: UserPublic;
  copy: Copy;
  lang: Language;
}

export function OfficialView({ user, copy, lang }: OfficialViewProps) {
  const [apps, setApps] = useState<OfficialApplication[]>([]);
  const [category, setCategory] = useState('Host');
  const [languages, setLanguages] = useState('Hindi, English');
  const [bio, setBio] = useState('');
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');

  useEffect(() => {
    const q = query(collection(db, 'officialApplications'), where('userId', '==', user.uid), limit(15));
    const unsub = onSnapshot(
      q,
      (snap) => {
        const list = snap.docs.map((d) => d.data() as OfficialApplication);
        list.sort((a, b) => (b.createdAt?.toMillis?.() || 0) - (a.createdAt?.toMillis?.() || 0));
        setApps(list);
      },
      (err) => handleFirestoreError(err, OperationType.LIST, 'officialApplications'),
    );
    return unsub;
  }, [user.uid]);

  const latestApp = apps[0] || null;
  const hasPending = latestApp?.status === 'pending';

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setMessage('');
    if (bio.trim().length < SCHEMA_LIMITS.APP_BIO_MIN) {
      setError(lang === 'hi' ? 'कम से कम 10 अक्षरों में अपने बारे में लिखें।' : 'Write at least 10 characters about your rooms and style.');
      return;
    }
    setBusy(true);
    try {
      await submitOfficialApplication(user, { category, languages: languages.trim() || 'Hindi, English', bio: bio.trim() });
      setBio('');
      setMessage(lang === 'hi' ? 'आपका मुफ्त आवेदन एडमिन समीक्षा के लिए भेज दिया गया।' : 'Your free Official Badge application was submitted.');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Submission failed.');
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
      <div className="lg:col-span-5 space-y-6">
        <div className="bg-gradient-to-br from-[#3B0764] via-[#5B21B6] to-[#7C3AED] text-white rounded-3xl p-6 sm:p-7">
          <p className="text-xs font-medium text-violet-200 mb-2">{copy.freeBadgeNote}</p>
          <h1 className="font-display text-2xl font-bold mb-2">{copy.officialTitle}</h1>
          <p className="text-sm text-violet-100/90 leading-relaxed mb-6">{copy.officialSubtitle}</p>
          <div className="bg-white text-[#1E1433] rounded-2xl p-4 flex items-center gap-3.5 shadow-sm">
            <Avatar src={user.photoURL} name={user.displayName} size="lg" vipTier={user.vipTier} isOfficial />
            <div className="min-w-0">
              <p className="font-display font-bold truncate">{user.displayName}</p>
              <p className="text-xs font-mono text-[#6D5F8A]">{user.uniqueId}</p>
              <div className="mt-1 flex items-center gap-2">
                <OfficialMark compact />
                <span className="text-slate-300">·</span>
                <span className="text-[11px] text-[#5B4F73]">{user.officialCategory || category}</span>
              </div>
            </div>
          </div>
        </div>

        <div className="bg-white border border-[#E8E3F2] rounded-2xl p-6 space-y-3.5 text-sm text-[#3B2E58]">
          <div className="flex items-start gap-3">
            <BadgeCheck className="w-5 h-5 text-violet-700 shrink-0 mt-0.5" />
            <span>{lang === 'hi' ? 'हर रूम, माइक सीट और चैट पर वेरिफाइड बैज' : 'Verified badge across rooms, seats, and chat'}</span>
          </div>
          <div className="flex items-start gap-3">
            <ShieldCheck className="w-5 h-5 text-violet-700 shrink-0 mt-0.5" />
            <span>{lang === 'hi' ? '100% मुफ्त — कोई शुल्क नहीं' : '100% free — 0 coins required'}</span>
          </div>
          <div className="flex items-start gap-3">
            <CheckCircle2 className="w-5 h-5 text-violet-700 shrink-0 mt-0.5" />
            <span>{lang === 'hi' ? 'एडमिन पैनल से त्वरित स्वीकृति' : 'Direct approval in Admin Panel'}</span>
          </div>
        </div>
      </div>

      <div className="lg:col-span-7 space-y-6">
        {user.isOfficial ? (
          <div className="bg-white border border-violet-300 rounded-3xl p-8 text-center">
            <BadgeCheck className="w-14 h-14 text-violet-700 mx-auto mb-3" />
            <h2 className="font-display text-2xl font-bold text-[#1E1433] mb-2">{copy.alreadyOfficialTitle}</h2>
            <p className="text-sm text-[#5B4F73] max-w-md mx-auto">{copy.alreadyOfficialDesc}</p>
          </div>
        ) : (
          <div className="bg-white border border-[#E8E3F2] rounded-3xl p-6 sm:p-8">
            <h2 className="font-display text-xl font-bold text-[#1E1433] mb-1">{copy.applyFree}</h2>
            <p className="text-xs text-[#6D5F8A] mb-6">{copy.freeBadgeNote}</p>
            {hasPending ? (
              <div className="rounded-2xl bg-violet-50 border border-violet-200 p-5 flex items-start gap-3">
                <Clock className="w-5 h-5 text-violet-700 shrink-0 mt-0.5" />
                <div>
                  <p className="font-semibold text-sm text-violet-900">{copy.pending}</p>
                  <p className="text-xs text-violet-800/80 mt-1">{latestApp.category} · {latestApp.languages}</p>
                  <p className="text-xs text-[#3B2E58] mt-2">{latestApp.bio}</p>
                </div>
              </div>
            ) : (
              <form onSubmit={handleSubmit} className="space-y-4">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <select value={category} onChange={(e) => setCategory(e.target.value)} className="w-full min-h-[44px] px-3.5 rounded-xl border border-[#DDD6FE] bg-[#FAF9FC] text-sm">
                    <option value="Host">Host</option>
                    <option value="Singer">Singer</option>
                    <option value="Truth & Dare">Truth &amp; Dare</option>
                    <option value="Poet / Shayari">Poet / Shayari</option>
                    <option value="Storyteller">Storyteller</option>
                  </select>
                  <input type="text" maxLength={60} value={languages} onChange={(e) => setLanguages(e.target.value)} placeholder={copy.languagesSpoken} required className="w-full min-h-[44px] px-4 rounded-xl border border-[#DDD6FE] bg-[#FAF9FC] text-sm" />
                </div>
                <textarea rows={4} maxLength={SCHEMA_LIMITS.APP_BIO_MAX} value={bio} onChange={(e) => setBio(e.target.value)} placeholder={copy.pitchBio} required className="w-full p-4 rounded-xl border border-[#DDD6FE] bg-[#FAF9FC] text-sm" />
                {error && <p className="text-xs text-rose-700 bg-rose-50 border border-rose-200 rounded-xl p-3">{error}</p>}
                {message && <p className="text-xs text-violet-900 bg-violet-50 border border-violet-200 rounded-xl p-3">{message}</p>}
                <button type="submit" disabled={busy} className="min-h-[46px] px-6 rounded-xl bg-violet-700 hover:bg-violet-800 text-white text-sm font-semibold cursor-pointer">
                  {busy ? copy.loading : copy.submitApplication}
                </button>
              </form>
            )}
          </div>
        )}

        {apps.length > 0 && (
          <div className="bg-white border border-[#E8E3F2] rounded-2xl overflow-hidden divide-y divide-[#F1ECF9]">
            {apps.map((app) => (
              <div key={app.id} className="px-6 py-4 space-y-1">
                <div className="flex items-center justify-between gap-2">
                  <p className="text-sm font-semibold text-[#1E1433]">{app.category} · {app.languages}</p>
                  <span className="text-xs font-semibold text-violet-700 capitalize">{app.status}</span>
                </div>
                <p className="text-xs text-[#5B4F73]">{app.bio}</p>
                {app.reviewNote && <p className="text-xs text-violet-800 bg-[#F5F3FF] rounded-lg px-3 py-2 mt-2">{copy.reviewNote}: {app.reviewNote}</p>}
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
