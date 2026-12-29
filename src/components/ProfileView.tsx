import { useEffect, useState } from 'react';
import { collection, limit, onSnapshot, query, where } from 'firebase/firestore';
import { Check, Copy as CopyIcon, Globe, LogOut, MessageSquare } from 'lucide-react';
import type { Copy } from '../i18n';
import type { Language, ReportCategory, SupportReport, UserPublic } from '../types';
import { submitReport, updateUserProfile } from '../lib/dataService';
import { db, handleFirestoreError, OperationType, SCHEMA_LIMITS } from '../lib/firebase';
import { Avatar, OfficialMark } from './Avatar';

interface ProfileViewProps {
  user: UserPublic;
  copy: Copy;
  lang: Language;
  onChangeLang: (lang: Language) => void;
  onSignOut: () => void;
}

export function ProfileView({ user, copy, lang, onChangeLang, onSignOut }: ProfileViewProps) {
  const [displayName, setDisplayName] = useState(user.displayName);
  const [bio, setBio] = useState(user.bio);
  const [photoURL, setPhotoURL] = useState(user.photoURL);
  const [copiedId, setCopiedId] = useState(false);
  const [saving, setSaving] = useState(false);
  const [saveMsg, setSaveMsg] = useState('');

  const [tickets, setTickets] = useState<SupportReport[]>([]);
  const [repCategory, setRepCategory] = useState<ReportCategory>('Technical');
  const [subject, setSubject] = useState('');
  const [message, setMessage] = useState('');
  const [sendingTicket, setSendingTicket] = useState(false);
  const [ticketMsg, setTicketMsg] = useState('');

  useEffect(() => {
    setDisplayName(user.displayName);
    setBio(user.bio);
    setPhotoURL(user.photoURL);
  }, [user.displayName, user.bio, user.photoURL]);

  useEffect(() => {
    const q = query(collection(db, 'reports'), where('userId', '==', user.uid), limit(25));
    const unsub = onSnapshot(
      q,
      (snap) => {
        const list = snap.docs.map((d) => d.data() as SupportReport);
        list.sort((a, b) => (b.createdAt?.toMillis?.() || 0) - (a.createdAt?.toMillis?.() || 0));
        setTickets(list);
      },
      (err) => handleFirestoreError(err, OperationType.LIST, 'reports'),
    );
    return unsub;
  }, [user.uid]);

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
      <div className="lg:col-span-6 bg-white border border-[#E8E3F2] rounded-3xl p-6 sm:p-7">
        <div className="flex items-start justify-between gap-4 mb-6">
          <div className="flex items-center gap-4 min-w-0">
            <Avatar src={user.photoURL} name={user.displayName} size="xl" vipTier={user.vipTier} isOfficial={user.isOfficial} />
            <div className="min-w-0">
              <h1 className="font-display text-xl font-bold text-[#1E1433] truncate">{user.displayName}</h1>
              <button
                type="button"
                onClick={() => {
                  void navigator.clipboard?.writeText(user.uniqueId);
                  setCopiedId(true);
                  window.setTimeout(() => setCopiedId(false), 1800);
                }}
                className="mt-1 inline-flex items-center gap-1.5 text-xs font-mono text-violet-700 hover:underline cursor-pointer"
              >
                <span>{user.uniqueId}</span>
                {copiedId ? <Check className="w-3.5 h-3.5" /> : <CopyIcon className="w-3.5 h-3.5" />}
                {copiedId && <span>{copy.copied}</span>}
              </button>
              {user.isOfficial && <div className="mt-1"><OfficialMark /></div>}
            </div>
          </div>
          <button
            type="button"
            onClick={onSignOut}
            className="min-h-[40px] px-3 rounded-xl border border-[#E8E3F2] text-xs font-semibold text-[#5B4F73] hover:text-rose-700 flex items-center gap-1.5 cursor-pointer shrink-0"
          >
            <LogOut className="w-4 h-4" />
            <span className="hidden sm:inline">{copy.signOut}</span>
          </button>
        </div>

        <div className="grid grid-cols-3 gap-3 py-4 border-y border-[#F1ECF9] mb-6 text-center">
          <div>
            <p className="font-mono text-lg font-bold tabular-nums">{user.coins.toLocaleString()}</p>
            <p className="text-[11px] text-[#6D5F8A]">{copy.coinBalance}</p>
          </div>
          <div>
            <p className="font-mono text-lg font-bold tabular-nums">{user.giftsSent}</p>
            <p className="text-[11px] text-[#6D5F8A]">{copy.giftsSent}</p>
          </div>
          <div>
            <p className="font-mono text-lg font-bold tabular-nums">{user.giftsReceived}</p>
            <p className="text-[11px] text-[#6D5F8A]">{copy.giftsReceived}</p>
          </div>
        </div>

        <form
          onSubmit={async (e) => {
            e.preventDefault();
            setSaving(true);
            setSaveMsg('');
            try {
              await updateUserProfile(user.uid, { displayName, bio, photoURL, language: lang });
              setSaveMsg(lang === 'hi' ? 'प्रोफाइल सेव हुई।' : 'Profile updated.');
            } finally {
              setSaving(false);
            }
          }}
          className="space-y-4"
        >
          <input type="text" maxLength={SCHEMA_LIMITS.DISPLAY_NAME_MAX} value={displayName} onChange={(e) => setDisplayName(e.target.value)} placeholder={copy.displayName} required className="w-full min-h-[44px] px-4 rounded-xl border border-[#DDD6FE] bg-[#FAF9FC] text-sm" />
          <input type="url" maxLength={SCHEMA_LIMITS.PHOTO_URL_MAX} value={photoURL} onChange={(e) => setPhotoURL(e.target.value)} placeholder="Profile Photo URL (https://...)" className="w-full min-h-[44px] px-4 rounded-xl border border-[#DDD6FE] bg-[#FAF9FC] text-sm" />
          <textarea rows={3} maxLength={SCHEMA_LIMITS.BIO_MAX} value={bio} onChange={(e) => setBio(e.target.value)} placeholder={copy.bioLabel} className="w-full p-3.5 rounded-xl border border-[#DDD6FE] bg-[#FAF9FC] text-sm" />
          <div className="grid grid-cols-2 gap-2">
            <button type="button" onClick={() => onChangeLang('en')} className={`min-h-[42px] rounded-xl border text-xs font-semibold flex items-center justify-center gap-2 cursor-pointer ${lang === 'en' ? 'border-violet-600 bg-violet-50 text-violet-800' : 'border-[#E8E3F2] text-[#5B4F73]'}`}>
              <Globe className="w-4 h-4" /> English
            </button>
            <button type="button" onClick={() => onChangeLang('hi')} className={`min-h-[42px] rounded-xl border text-xs font-semibold flex items-center justify-center gap-2 cursor-pointer ${lang === 'hi' ? 'border-violet-600 bg-violet-50 text-violet-800' : 'border-[#E8E3F2] text-[#5B4F73]'}`}>
              <Globe className="w-4 h-4" /> हिन्दी
            </button>
          </div>
          {saveMsg && <p className="text-xs text-violet-800 bg-violet-50 rounded-xl px-3.5 py-2">{saveMsg}</p>}
          <button type="submit" disabled={saving} className="w-full min-h-[44px] rounded-xl bg-violet-700 hover:bg-violet-800 text-white text-sm font-semibold cursor-pointer">
            {saving ? copy.loading : copy.save}
          </button>
        </form>
      </div>

      <div className="lg:col-span-6 space-y-6">
        <div className="bg-white border border-[#E8E3F2] rounded-3xl p-6 sm:p-7">
          <div className="flex items-center gap-2.5 mb-1">
            <MessageSquare className="w-5 h-5 text-violet-700" />
            <h2 className="font-display text-lg font-bold text-[#1E1433]">{copy.supportTitle}</h2>
          </div>
          <p className="text-xs text-[#6D5F8A] mb-5">{copy.supportSubtitle}</p>
          <form
            onSubmit={async (e) => {
              e.preventDefault();
              if (subject.trim().length < 3 || message.trim().length < 5) return;
              setSendingTicket(true);
              setTicketMsg('');
              try {
                await submitReport(user, { category: repCategory, subject: subject.trim(), message: message.trim() });
                setSubject('');
                setMessage('');
                setTicketMsg(lang === 'hi' ? 'रिपोर्ट भेज दी गई।' : 'Support ticket submitted.');
              } finally {
                setSendingTicket(false);
              }
            }}
            className="space-y-4"
          >
            <select value={repCategory} onChange={(e) => setRepCategory(e.target.value as ReportCategory)} className="w-full min-h-[44px] px-3.5 rounded-xl border border-[#DDD6FE] bg-[#FAF9FC] text-sm">
              <option value="Technical">Technical</option>
              <option value="Coins & VIP">Coins &amp; VIP</option>
              <option value="Official Badge">Official Badge</option>
              <option value="Room Feedback">Room Feedback</option>
              <option value="Other">Other</option>
            </select>
            <input type="text" maxLength={SCHEMA_LIMITS.REPORT_SUBJECT_MAX} value={subject} onChange={(e) => setSubject(e.target.value)} placeholder={copy.subjectLabel} required className="w-full min-h-[44px] px-4 rounded-xl border border-[#DDD6FE] bg-[#FAF9FC] text-sm" />
            <textarea rows={3} maxLength={SCHEMA_LIMITS.REPORT_MESSAGE_MAX} value={message} onChange={(e) => setMessage(e.target.value)} placeholder={copy.messageLabel} required className="w-full p-3.5 rounded-xl border border-[#DDD6FE] bg-[#FAF9FC] text-sm" />
            {ticketMsg && <p className="text-xs text-violet-800 bg-violet-50 rounded-xl px-3.5 py-2">{ticketMsg}</p>}
            <button type="submit" disabled={sendingTicket} className="min-h-[44px] px-6 rounded-xl bg-[#1E1433] hover:bg-violet-800 text-white text-sm font-semibold cursor-pointer">
              {sendingTicket ? copy.loading : copy.submitTicket}
            </button>
          </form>
        </div>

        <div className="bg-white border border-[#E8E3F2] rounded-2xl overflow-hidden divide-y divide-[#F1ECF9]">
          <div className="px-6 py-4"><h3 className="font-display text-sm font-bold">{copy.myTickets}</h3></div>
          {tickets.length === 0 ? (
            <p className="p-6 text-xs text-[#6D5F8A] text-center">{copy.noTickets}</p>
          ) : (
            tickets.map((t) => (
              <div key={t.id} className="px-6 py-4 space-y-1">
                <div className="flex items-center justify-between gap-2">
                  <p className="text-sm font-semibold truncate">{t.subject}</p>
                  <span className="text-xs font-semibold text-violet-700 capitalize shrink-0">{t.status.replace('_', ' ')}</span>
                </div>
                <p className="text-xs text-[#5B4F73]">{t.message}</p>
                {t.adminReply && <p className="text-xs text-violet-900 bg-[#F5F3FF] rounded-lg px-3 py-2 mt-2">Admin: {t.adminReply}</p>}
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
}
