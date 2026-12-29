import { useEffect, useState } from 'react';
import { collection, limit, onSnapshot, query } from 'firebase/firestore';
import { Archive, BadgeCheck, Coins, Crown, Gift, Plus, RotateCcw, Trash2 } from 'lucide-react';
import type { Copy } from '../i18n';
import type { CoinPackage, GiftItem, Language, OfficialApplication, Room, SupportReport, UserPublic, VipTier } from '../types';
import { GIFT_ICON_OPTIONS } from '../lib/constants';
import {
  adminAdjustCoins,
  adminDeleteCoinPackage,
  adminDeleteGift,
  adminDeleteRoom,
  adminSaveCoinPackage,
  adminSaveGift,
  adminSeedStarterData,
  adminSetVip,
  adminToggleOfficial,
  adminUpdateRoomStatus,
  reviewOfficialApplication,
  updateReportAdmin,
} from '../lib/dataService';
import { db, handleFirestoreError, OperationType } from '../lib/firebase';
import { Avatar } from './Avatar';
import { GiftIcon } from './GiftIcon';

type AdminSection = 'overview' | 'users' | 'official' | 'coins' | 'vip' | 'gifts' | 'rooms' | 'reports';

interface AdminPanelViewProps {
  currentAdmin: UserPublic;
  rooms: Room[];
  gifts: GiftItem[];
  packages: CoinPackage[];
  copy: Copy;
  lang: Language;
}

export function AdminPanelView({ currentAdmin, rooms, gifts, packages, copy, lang }: AdminPanelViewProps) {
  const [section, setSection] = useState<AdminSection>('overview');
  const [users, setUsers] = useState<UserPublic[]>([]);
  const [apps, setApps] = useState<OfficialApplication[]>([]);
  const [reports, setReports] = useState<SupportReport[]>([]);
  const [userSearch, setUserSearch] = useState('');
  const [seeding, setSeeding] = useState(false);
  const [notice, setNotice] = useState('');

  const [coinDeltaMap, setCoinDeltaMap] = useState<Record<string, string>>({});
  const [reviewNotes, setReviewNotes] = useState<Record<string, string>>({});
  const [reportReplies, setReportReplies] = useState<Record<string, string>>({});

  const [gName, setGName] = useState('');
  const [gNameHi, setGNameHi] = useState('');
  const [gIcon, setGIcon] = useState<string>('Crown');
  const [gColor, setGColor] = useState('#7C3AED');
  const [gCoins, setGCoins] = useState('100');

  const [pTitle, setPTitle] = useState('');
  const [pTitleHi, setPTitleHi] = useState('');
  const [pCoins, setPCoins] = useState('500');
  const [pBonus, setPBonus] = useState('50');
  const [pPrice, setPPrice] = useState('₹99');
  const [pPopular, setPPopular] = useState(false);

  const showNotice = (msg: string) => {
    setNotice(msg);
    window.setTimeout(() => setNotice(''), 3000);
  };

  useEffect(() => {
    const uUnsub = onSnapshot(query(collection(db, 'usersPublic'), limit(100)), (snap) => setUsers(snap.docs.map((d) => d.data() as UserPublic)), (err) => handleFirestoreError(err, OperationType.LIST, 'usersPublic'));
    const aUnsub = onSnapshot(query(collection(db, 'officialApplications'), limit(50)), (snap) => {
      const list = snap.docs.map((d) => d.data() as OfficialApplication);
      list.sort((a, b) => (b.createdAt?.toMillis?.() || 0) - (a.createdAt?.toMillis?.() || 0));
      setApps(list);
    }, (err) => handleFirestoreError(err, OperationType.LIST, 'officialApplications'));
    const rUnsub = onSnapshot(query(collection(db, 'reports'), limit(50)), (snap) => {
      const list = snap.docs.map((d) => d.data() as SupportReport);
      list.sort((a, b) => (b.createdAt?.toMillis?.() || 0) - (a.createdAt?.toMillis?.() || 0));
      setReports(list);
    }, (err) => handleFirestoreError(err, OperationType.LIST, 'reports'));

    return () => { uUnsub(); aUnsub(); rUnsub(); };
  }, []);

  const sections: Array<{ id: AdminSection; label: string }> = [
    { id: 'overview', label: copy.tabOverview },
    { id: 'users', label: copy.tabUsers },
    { id: 'official', label: copy.tabOfficialApps },
    { id: 'coins', label: copy.tabCoins },
    { id: 'vip', label: copy.tabVip },
    { id: 'gifts', label: copy.tabGifts },
    { id: 'rooms', label: copy.tabRooms },
    { id: 'reports', label: copy.tabReports },
  ];

  const filteredUsers = users.filter((u) => {
    const q = userSearch.trim().toLowerCase();
    return !q || u.displayName.toLowerCase().includes(q) || u.uniqueId.toLowerCase().includes(q);
  });

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl font-bold text-[#1E1433]">{copy.adminTitle}</h1>
          <p className="text-sm text-[#6D5F8A] mt-0.5">{copy.adminSubtitle}</p>
        </div>
        <button
          type="button"
          disabled={seeding}
          onClick={async () => {
            setSeeding(true);
            try { await adminSeedStarterData(currentAdmin); showNotice(copy.seedSuccess); } finally { setSeeding(false); }
          }}
          className="min-h-[42px] px-4 rounded-xl bg-violet-700 hover:bg-violet-800 text-white text-xs font-semibold cursor-pointer whitespace-nowrap shrink-0"
        >
          {seeding ? copy.seeding : copy.seedStarterData}
        </button>
      </div>

      {notice && <div className="rounded-xl bg-violet-50 border border-violet-200 px-4 py-3 text-sm font-medium text-violet-900">{notice}</div>}

      <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar pb-1 border-b border-[#E8E3F2]">
        {sections.map((s) => (
          <button
            key={s.id}
            type="button"
            onClick={() => setSection(s.id)}
            className={`min-h-[40px] px-3.5 rounded-t-xl text-xs font-semibold whitespace-nowrap shrink-0 cursor-pointer border-b-2 ${
              section === s.id ? 'border-violet-700 text-violet-800 bg-violet-50/70' : 'border-transparent text-[#5B4F73]'
            }`}
          >
            {s.label}
          </button>
        ))}
      </div>

      {section === 'overview' && (
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          <div className="bg-white border border-[#E8E3F2] rounded-2xl p-5"><p className="text-xs text-[#6D5F8A] mb-1">{copy.totalUsers}</p><p className="font-mono text-3xl font-bold tabular-nums">{users.length}</p></div>
          <div className="bg-white border border-[#E8E3F2] rounded-2xl p-5"><p className="text-xs text-[#6D5F8A] mb-1">{copy.activeRoomsCount}</p><p className="font-mono text-3xl font-bold tabular-nums">{rooms.filter((r) => r.status === 'active').length}</p></div>
          <div className="bg-white border border-[#E8E3F2] rounded-2xl p-5"><p className="text-xs text-[#6D5F8A] mb-1">{copy.pendingAppsCount}</p><p className="font-mono text-3xl font-bold text-violet-700 tabular-nums">{apps.filter((a) => a.status === 'pending').length}</p></div>
          <div className="bg-white border border-[#E8E3F2] rounded-2xl p-5"><p className="text-xs text-[#6D5F8A] mb-1">{copy.openReportsCount}</p><p className="font-mono text-3xl font-bold tabular-nums">{reports.filter((r) => r.status !== 'resolved').length}</p></div>
        </div>
      )}

      {section === 'users' && (
        <div className="space-y-4">
          <input type="search" value={userSearch} onChange={(e) => setUserSearch(e.target.value)} placeholder={lang === 'hi' ? 'नाम या AL-ID से खोजें...' : 'Search by name or AL-ID...'} className="w-full max-w-sm min-h-[42px] px-4 rounded-xl border border-[#DDD6FE] bg-white text-sm" />
          <div className="bg-white border border-[#E8E3F2] rounded-2xl overflow-hidden divide-y divide-[#F1ECF9]">
            {filteredUsers.map((u) => (
              <div key={u.uid} className="p-4 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
                <div className="flex items-center gap-3 min-w-0">
                  <Avatar src={u.photoURL} name={u.displayName} size="md" vipTier={u.vipTier} isOfficial={u.isOfficial} />
                  <div className="min-w-0">
                    <p className="text-sm font-semibold truncate">{u.displayName}</p>
                    <p className="text-xs text-[#6D5F8A] font-mono tabular-nums">{u.uniqueId} · {u.coins.toLocaleString()} coins · VIP{u.vipTier}</p>
                  </div>
                </div>
                <div className="flex flex-wrap items-center gap-2">
                  <input type="number" placeholder="+/- coins" value={coinDeltaMap[u.uid] || ''} onChange={(e) => setCoinDeltaMap((p) => ({ ...p, [u.uid]: e.target.value }))} className="w-24 min-h-[38px] px-2.5 rounded-lg border border-[#DDD6FE] text-xs font-mono" />
                  <button type="button" onClick={async () => { const d = Math.round(Number(coinDeltaMap[u.uid] || 0)); if (!d) return; await adminAdjustCoins(u.uid, d, 'Admin wallet adjustment'); setCoinDeltaMap((p) => ({ ...p, [u.uid]: '' })); showNotice('Coins updated.'); }} className="min-h-[38px] px-3 rounded-lg bg-violet-700 text-white text-xs font-semibold cursor-pointer">{copy.grantCoins}</button>
                  <button type="button" onClick={() => void adminToggleOfficial(u.uid, !u.isOfficial)} className={`min-h-[38px] px-3 rounded-lg border text-xs font-semibold inline-flex items-center gap-1 cursor-pointer ${u.isOfficial ? 'border-violet-600 bg-violet-50 text-violet-800' : 'border-[#E8E3F2] text-[#5B4F73]'}`}><BadgeCheck className="w-3.5 h-3.5" />{u.isOfficial ? 'Official' : 'Grant Official'}</button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {section === 'official' && (
        <div className="space-y-3">
          {apps.length === 0 ? <div className="bg-white border border-[#E8E3F2] rounded-2xl p-8 text-center text-sm text-[#6D5F8A]">No official applications yet.</div> : apps.map((app) => (
            <div key={app.id} className="bg-white border border-[#E8E3F2] rounded-2xl p-5 space-y-3">
              <div className="flex items-start justify-between gap-3">
                <div><p className="font-display font-bold">{app.applicantName} <span className="font-mono text-xs font-normal text-[#6D5F8A]">({app.uniqueId})</span></p><p className="text-xs text-[#6D5F8A]">{app.category} · {app.languages}</p></div>
                <span className="text-xs font-semibold capitalize text-violet-700">{app.status}</span>
              </div>
              <p className="text-sm text-[#3B2E58]">{app.bio}</p>
              <div className="flex flex-col sm:flex-row gap-2">
                <input type="text" placeholder={copy.reviewNote} value={reviewNotes[app.id] ?? app.reviewNote} onChange={(e) => setReviewNotes((p) => ({ ...p, [app.id]: e.target.value }))} className="flex-1 min-h-[40px] px-3 rounded-lg border border-[#DDD6FE] text-xs" />
                <button type="button" onClick={async () => { await reviewOfficialApplication(app, 'approved', reviewNotes[app.id] || 'Approved!', currentAdmin.uid); showNotice('Approved!'); }} className="min-h-[40px] px-4 rounded-lg bg-violet-700 text-white text-xs font-semibold cursor-pointer">{copy.approve}</button>
                <button type="button" onClick={async () => { await reviewOfficialApplication(app, 'rejected', reviewNotes[app.id] || 'Please add more details.', currentAdmin.uid); showNotice('Rejected.'); }} className="min-h-[40px] px-4 rounded-lg border border-rose-200 text-rose-700 text-xs font-semibold cursor-pointer">{copy.reject}</button>
              </div>
            </div>
          ))}
        </div>
      )}

      {section === 'coins' && (
        <div className="space-y-6">
          <form onSubmit={async (e) => { e.preventDefault(); if (!pTitle.trim()) return; await adminSaveCoinPackage({ title: pTitle.trim(), titleHi: pTitleHi.trim() || pTitle.trim(), coins: Number(pCoins) || 500, bonusCoins: Number(pBonus) || 0, priceLabel: pPrice.trim() || '₹99', popular: pPopular, active: true, sortOrder: packages.length + 1 }); setPTitle(''); setPTitleHi(''); showNotice('Coin package added.'); }} className="bg-white border border-[#E8E3F2] rounded-2xl p-5 space-y-3">
            <h3 className="font-display text-sm font-bold flex items-center gap-1.5"><Coins className="w-4 h-4 text-violet-700" />{copy.addPackage}</h3>
            <div className="grid grid-cols-1 sm:grid-cols-5 gap-2.5">
              <input type="text" placeholder="Title (EN)" value={pTitle} onChange={(e) => setPTitle(e.target.value)} required className="min-h-[40px] px-3 rounded-lg border border-[#DDD6FE] text-xs" />
              <input type="text" placeholder="Title (HI)" value={pTitleHi} onChange={(e) => setPTitleHi(e.target.value)} className="min-h-[40px] px-3 rounded-lg border border-[#DDD6FE] text-xs" />
              <input type="number" placeholder="Coins" value={pCoins} onChange={(e) => setPCoins(e.target.value)} className="min-h-[40px] px-3 rounded-lg border border-[#DDD6FE] text-xs font-mono" />
              <input type="number" placeholder="Bonus" value={pBonus} onChange={(e) => setPBonus(e.target.value)} className="min-h-[40px] px-3 rounded-lg border border-[#DDD6FE] text-xs font-mono" />
              <input type="text" placeholder="Price" value={pPrice} onChange={(e) => setPPrice(e.target.value)} className="min-h-[40px] px-3 rounded-lg border border-[#DDD6FE] text-xs font-mono" />
            </div>
            <div className="flex items-center justify-between">
              <label className="inline-flex items-center gap-2 text-xs"><input type="checkbox" checked={pPopular} onChange={(e) => setPPopular(e.target.checked)} />Popular</label>
              <button type="submit" className="min-h-[38px] px-4 rounded-lg bg-violet-700 text-white text-xs font-semibold inline-flex items-center gap-1 cursor-pointer"><Plus className="w-3.5 h-3.5" />{copy.addPackage}</button>
            </div>
          </form>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
            {packages.map((p) => (
              <div key={p.id} className="bg-white border border-[#E8E3F2] rounded-2xl p-4 flex flex-col justify-between">
                <div><p className="text-sm font-bold">{p.title}</p><p className="text-xs font-mono text-violet-700 mt-1">{p.coins} + {p.bonusCoins} bonus · {p.priceLabel}</p></div>
                <button type="button" onClick={() => void adminDeleteCoinPackage(p.id)} className="self-end mt-4 text-xs text-rose-600 hover:underline inline-flex items-center gap-1 cursor-pointer"><Trash2 className="w-3.5 h-3.5" />{copy.deleteLabel}</button>
              </div>
            ))}
          </div>
        </div>
      )}

      {section === 'vip' && (
        <div className="bg-white border border-[#E8E3F2] rounded-2xl overflow-hidden divide-y divide-[#F1ECF9]">
          {users.map((u) => (
            <div key={u.uid} className="p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div className="flex items-center gap-3"><Avatar src={u.photoURL} name={u.displayName} size="sm" vipTier={u.vipTier} isOfficial={u.isOfficial} /><div><p className="text-sm font-semibold">{u.displayName}</p><p className="text-xs font-mono text-[#6D5F8A]">{u.uniqueId}</p></div></div>
              <div className="flex items-center gap-1.5">
                {([0, 1, 2, 3] as VipTier[]).map((tier) => (
                  <button key={tier} type="button" onClick={() => void adminSetVip(u.uid, tier)} className={`min-h-[34px] px-3 rounded-lg text-xs font-semibold cursor-pointer inline-flex items-center gap-1 ${u.vipTier === tier ? 'bg-violet-700 text-white' : 'bg-[#F5F3FF] text-[#3B2E58]'}`}>
                    {tier > 0 && <Crown className="w-3 h-3" />}{tier === 0 ? 'None' : `VIP ${tier}`}
                  </button>
                ))}
              </div>
            </div>
          ))}
        </div>
      )}

      {section === 'gifts' && (
        <div className="space-y-6">
          <form onSubmit={async (e) => { e.preventDefault(); if (!gName.trim()) return; await adminSaveGift({ name: gName.trim(), nameHi: gNameHi.trim() || gName.trim(), icon: gIcon, color: gColor, coins: Number(gCoins) || 50, active: true, sortOrder: gifts.length + 1 }); setGName(''); setGNameHi(''); showNotice('Gift added.'); }} className="bg-white border border-[#E8E3F2] rounded-2xl p-5 space-y-3">
            <h3 className="font-display text-sm font-bold flex items-center gap-1.5"><Gift className="w-4 h-4 text-violet-700" />{copy.addGift}</h3>
            <div className="grid grid-cols-1 sm:grid-cols-5 gap-2.5">
              <input type="text" placeholder="Name (EN)" value={gName} onChange={(e) => setGName(e.target.value)} required className="min-h-[40px] px-3 rounded-lg border border-[#DDD6FE] text-xs" />
              <input type="text" placeholder="Name (HI)" value={gNameHi} onChange={(e) => setGNameHi(e.target.value)} className="min-h-[40px] px-3 rounded-lg border border-[#DDD6FE] text-xs" />
              <select value={gIcon} onChange={(e) => setGIcon(e.target.value)} className="min-h-[40px] px-3 rounded-lg border border-[#DDD6FE] text-xs">{GIFT_ICON_OPTIONS.map((ic) => <option key={ic} value={ic}>{ic}</option>)}</select>
              <input type="number" placeholder="Coins" value={gCoins} onChange={(e) => setGCoins(e.target.value)} className="min-h-[40px] px-3 rounded-lg border border-[#DDD6FE] text-xs font-mono" />
              <input type="color" value={gColor} onChange={(e) => setGColor(e.target.value)} className="min-h-[40px] w-full rounded-lg border border-[#DDD6FE] p-1 cursor-pointer" />
            </div>
            <button type="submit" className="min-h-[38px] px-4 rounded-lg bg-violet-700 text-white text-xs font-semibold inline-flex items-center gap-1 cursor-pointer"><Plus className="w-3.5 h-3.5" />{copy.addGift}</button>
          </form>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            {gifts.map((g) => (
              <div key={g.id} className="bg-white border border-[#E8E3F2] rounded-2xl p-4 flex flex-col items-center gap-2 text-center">
                <GiftIcon icon={g.icon} className="w-8 h-8" color={g.color} />
                <p className="text-xs font-bold">{g.name}</p>
                <p className="text-[11px] font-mono text-violet-700 tabular-nums">{g.coins} coins</p>
                <button type="button" onClick={() => void adminDeleteGift(g.id)} className="text-[11px] text-rose-600 hover:underline cursor-pointer">{copy.deleteLabel}</button>
              </div>
            ))}
          </div>
        </div>
      )}

      {section === 'rooms' && (
        <div className="bg-white border border-[#E8E3F2] rounded-2xl overflow-hidden divide-y divide-[#F1ECF9]">
          {rooms.length === 0 ? <p className="p-6 text-sm text-[#6D5F8A] text-center">No rooms created yet.</p> : rooms.map((r) => (
            <div key={r.id} className="p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div><p className="text-sm font-bold">{r.title}</p><p className="text-xs text-[#6D5F8A]">{r.ownerName} · {r.category} · {r.isPrivate ? 'Private' : 'Public'} · {r.status}</p></div>
              <div className="flex items-center gap-2">
                <button type="button" onClick={() => void adminUpdateRoomStatus(r.id, r.status === 'active' ? 'archived' : 'active')} className="min-h-[36px] px-3 rounded-lg border border-[#E8E3F2] text-xs font-semibold inline-flex items-center gap-1 cursor-pointer">
                  {r.status === 'active' ? <><Archive className="w-3.5 h-3.5" />{copy.archiveLabel}</> : <><RotateCcw className="w-3.5 h-3.5" />{copy.restoreLabel}</>}
                </button>
                <button type="button" onClick={() => void adminDeleteRoom(r.id)} className="min-h-[36px] px-3 rounded-lg border border-rose-200 text-rose-700 text-xs font-semibold inline-flex items-center gap-1 cursor-pointer"><Trash2 className="w-3.5 h-3.5" />{copy.deleteLabel}</button>
              </div>
            </div>
          ))}
        </div>
      )}

      {section === 'reports' && (
        <div className="space-y-3">
          {reports.length === 0 ? <div className="bg-white border border-[#E8E3F2] rounded-2xl p-8 text-center text-sm text-[#6D5F8A]">No support tickets yet.</div> : reports.map((rep) => (
            <div key={rep.id} className="bg-white border border-[#E8E3F2] rounded-2xl p-5 space-y-3">
              <div className="flex items-start justify-between gap-3">
                <div><p className="font-display font-bold">{rep.subject}</p><p className="text-xs text-[#6D5F8A]">{rep.userName} ({rep.uniqueId}) · {rep.category}</p></div>
                <span className="text-xs font-semibold capitalize text-violet-700">{rep.status.replace('_', ' ')}</span>
              </div>
              <p className="text-sm text-[#3B2E58]">{rep.message}</p>
              <div className="flex flex-col sm:flex-row gap-2">
                <input type="text" placeholder={copy.adminReplyLabel} value={reportReplies[rep.id] ?? rep.adminReply} onChange={(e) => setReportReplies((p) => ({ ...p, [rep.id]: e.target.value }))} className="flex-1 min-h-[40px] px-3 rounded-lg border border-[#DDD6FE] text-xs" />
                <button type="button" onClick={async () => { await updateReportAdmin(rep, 'resolved', reportReplies[rep.id] || 'Resolved.'); showNotice('Resolved.'); }} className="min-h-[40px] px-4 rounded-lg bg-violet-700 text-white text-xs font-semibold cursor-pointer">{copy.markResolved}</button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
