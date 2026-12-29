import { useEffect, useMemo, useState } from 'react';
import { onAuthStateChanged, signOut, type User } from 'firebase/auth';
import { collection, doc, limit, onSnapshot, query, where } from 'firebase/firestore';
import { BadgeCheck, Coins, Globe, Lock, Mic2, Plus, Radio, Search, Shield, User as UserIcon, Wallet, X } from 'lucide-react';
import type { AppTab, CoinPackage, GiftItem, Language, Room, RoomCategory, UserPublic } from './types';
import { getCopy } from './i18n';
import { ROOM_CATEGORIES } from './lib/constants';
import { createRoom, ensureUserProfile } from './lib/dataService';
import { auth, db, handleFirestoreError, OperationType } from './lib/firebase';
import { AdminPanelView } from './components/AdminPanelView';
import { AuthScreen } from './components/AuthScreen';
import { BrandMark } from './components/BrandMark';
import { CreateRoomModal } from './components/CreateRoomModal';
import { ErrorBoundary } from './components/ErrorBoundary';
import { OfficialView } from './components/OfficialView';
import { ProfileView } from './components/ProfileView';
import { RoomCard } from './components/RoomCard';
import { VoiceRoomView } from './components/VoiceRoomView';
import { WalletView } from './components/WalletView';

function AchatApp() {
  const [lang, setLang] = useState<Language>(() => (window.localStorage.getItem('achat_lang') === 'hi' ? 'hi' : 'en'));
  const copy = useMemo(() => getCopy(lang), [lang]);

  const [authReady, setAuthReady] = useState(false);
  const [fbUser, setFbUser] = useState<User | null>(null);
  const [profile, setProfile] = useState<UserPublic | null>(null);
  const [isAdmin, setIsAdmin] = useState(false);

  const [activeTab, setActiveTab] = useState<AppTab>('rooms');
  const [rooms, setRooms] = useState<Room[]>([]);
  const [gifts, setGifts] = useState<GiftItem[]>([]);
  const [packages, setPackages] = useState<CoinPackage[]>([]);

  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<'ALL' | RoomCategory>('ALL');
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [activeRoom, setActiveRoom] = useState<Room | null>(null);

  const [lockedRoom, setLockedRoom] = useState<Room | null>(null);
  const [passcodeInput, setPasscodeInput] = useState('');
  const [passcodeError, setPasscodeError] = useState('');

  const handleChangeLang = (next: Language) => {
    setLang(next);
    window.localStorage.setItem('achat_lang', next);
  };

  useEffect(() => {
    const unsub = onAuthStateChanged(auth, async (user) => {
      setFbUser(user);
      if (user) {
        try {
          const res = await ensureUserProfile(user, lang);
          setProfile(res.profile);
          setIsAdmin(res.isAdmin);
        } catch (err) {
          console.error(err);
        }
      } else {
        setProfile(null);
        setIsAdmin(false);
        setActiveRoom(null);
      }
      setAuthReady(true);
    });
    return unsub;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const uid = fbUser?.uid;

  useEffect(() => {
    if (!authReady || !uid) return;
    return onSnapshot(
      doc(db, 'usersPublic', uid),
      (snap) => { if (snap.exists()) setProfile(snap.data() as UserPublic); },
      (err) => handleFirestoreError(err, OperationType.GET, `usersPublic/${uid}`),
    );
  }, [authReady, uid]);

  useEffect(() => {
    if (!authReady || !uid) return;
    const rUnsub = onSnapshot(
      query(collection(db, 'rooms'), where('status', 'in', ['active', 'archived']), limit(50)),
      (snap) => {
        const list = snap.docs.map((d) => d.data() as Room);
        list.sort((a, b) => (b.createdAt?.toMillis?.() || 0) - (a.createdAt?.toMillis?.() || 0));
        setRooms(list);
      },
      (err) => handleFirestoreError(err, OperationType.LIST, 'rooms'),
    );
    const gUnsub = onSnapshot(
      query(collection(db, 'gifts'), where('active', 'in', [true, false]), limit(40)),
      (snap) => {
        const list = snap.docs.map((d) => d.data() as GiftItem);
        list.sort((a, b) => a.sortOrder - b.sortOrder);
        setGifts(list);
      },
      (err) => handleFirestoreError(err, OperationType.LIST, 'gifts'),
    );
    const pUnsub = onSnapshot(
      query(collection(db, 'coinPackages'), where('active', 'in', [true, false]), limit(20)),
      (snap) => {
        const list = snap.docs.map((d) => d.data() as CoinPackage);
        list.sort((a, b) => a.sortOrder - b.sortOrder);
        setPackages(list);
      },
      (err) => handleFirestoreError(err, OperationType.LIST, 'coinPackages'),
    );
    return () => { rUnsub(); gUnsub(); pUnsub(); };
  }, [authReady, uid]);

  const handleJoinRoom = (room: Room) => {
    if (!profile) return;
    if (room.isPrivate && room.ownerId !== profile.uid && !room.adminUids.includes(profile.uid) && !isAdmin) {
      setLockedRoom(room);
      setPasscodeInput('');
      setPasscodeError('');
      return;
    }
    setActiveRoom(room);
  };

  const visibleRooms = useMemo(() => rooms.filter((r) => {
    if (r.status !== 'active') return false;
    if (selectedCategory !== 'ALL' && r.category !== selectedCategory) return false;
    const q = searchQuery.trim().toLowerCase();
    return !q || r.title.toLowerCase().includes(q) || r.ownerName.toLowerCase().includes(q) || r.ownerUniqueId.toLowerCase().includes(q);
  }), [rooms, selectedCategory, searchQuery]);

  if (!authReady) {
    return (
      <div className="min-h-screen bg-[#FAF9FC] flex flex-col items-center justify-center gap-3">
        <BrandMark size="md" />
        <p className="text-sm font-medium text-[#5B4F73]">{copy.loading}</p>
      </div>
    );
  }

  if (!fbUser || !profile) {
    return <AuthScreen copy={copy} lang={lang} onChangeLang={handleChangeLang} />;
  }

  const navItems: Array<{ id: AppTab; label: string; icon: typeof Radio }> = [
    { id: 'rooms', label: copy.navRooms, icon: Radio },
    { id: 'wallet', label: copy.navWallet, icon: Wallet },
    { id: 'official', label: copy.navOfficial, icon: BadgeCheck },
    { id: 'profile', label: copy.navProfile, icon: UserIcon },
  ];
  if (isAdmin) navItems.push({ id: 'admin', label: copy.navAdmin, icon: Shield });

  return (
    <div className="min-h-screen bg-[#FAF9FC] text-[#1E1433] flex flex-col">
      <header className="sticky top-0 z-30 h-14 bg-white/95 backdrop-blur-md border-b border-[#E8E3F2]">
        <div className="max-w-7xl mx-auto h-full px-4 sm:px-6 flex items-center justify-between gap-8">
          <button type="button" onClick={() => setActiveTab('rooms')} className="flex items-center gap-2.5 whitespace-nowrap shrink-0 cursor-pointer">
            <BrandMark size="sm" />
            <span className="font-display text-lg font-extrabold tracking-tight text-violet-900">{copy.appName}</span>
          </button>
          <nav className="hidden md:flex items-center gap-6">
            {navItems.map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => setActiveTab(item.id)}
                className={`text-sm font-semibold whitespace-nowrap shrink-0 pb-0.5 cursor-pointer ${
                  activeTab === item.id ? 'text-violet-700 border-b-2 border-violet-700' : 'text-[#5B4F73] hover:text-[#1E1433]'
                }`}
              >
                {item.label}
              </button>
            ))}
          </nav>
          <button type="button" onClick={() => setShowCreateModal(true)} className="min-h-[38px] px-4 rounded-xl bg-violet-700 hover:bg-violet-800 text-white text-xs font-semibold flex items-center gap-1.5 whitespace-nowrap shrink-0 cursor-pointer">
            <Plus className="w-4 h-4" />
            <span>{copy.createRoom}</span>
          </button>
        </div>
      </header>

      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 py-6 pb-24 md:pb-10">
        {activeTab === 'rooms' && (
          <div className="space-y-6">
            <section className="rounded-3xl bg-gradient-to-br from-[#3B0764] via-[#5B21B6] to-[#7C3AED] text-white p-6 sm:p-8 flex flex-col lg:flex-row lg:items-center justify-between gap-6">
              <div className="max-w-xl">
                <p className="text-xs font-medium text-violet-200 mb-1.5">{copy.appName} · {copy.version} · {copy.noKickPolicy}</p>
                <h1 className="font-display text-2xl sm:text-3xl font-extrabold tracking-tight text-balance">{copy.tagline}</h1>
              </div>
              <div className="flex flex-wrap items-center gap-3 shrink-0">
                <button type="button" onClick={() => setActiveTab('wallet')} className="min-h-[42px] px-4 rounded-xl bg-white/15 hover:bg-white/25 text-white text-xs font-mono font-semibold flex items-center gap-2 cursor-pointer tabular-nums">
                  <Coins className="w-4 h-4 text-amber-300" />
                  <span>{profile.coins.toLocaleString()}</span>
                </button>
                <button type="button" onClick={() => handleChangeLang(lang === 'en' ? 'hi' : 'en')} className="min-h-[42px] px-4 rounded-xl bg-white/15 hover:bg-white/25 text-white text-xs font-semibold flex items-center gap-1.5 cursor-pointer">
                  <Globe className="w-4 h-4" />
                  <span>{lang === 'en' ? 'हिन्दी' : 'English'}</span>
                </button>
              </div>
            </section>

            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
              <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar pb-1">
                <button type="button" onClick={() => setSelectedCategory('ALL')} className={`min-h-[38px] px-3.5 rounded-xl text-xs font-semibold whitespace-nowrap shrink-0 cursor-pointer ${selectedCategory === 'ALL' ? 'bg-violet-700 text-white' : 'bg-white border border-[#E8E3F2] text-[#5B4F73]'}`}>
                  {copy.allRooms}
                </button>
                {ROOM_CATEGORIES.map((cat) => (
                  <button key={cat} type="button" onClick={() => setSelectedCategory(cat)} className={`min-h-[38px] px-3.5 rounded-xl text-xs font-semibold whitespace-nowrap shrink-0 cursor-pointer ${selectedCategory === cat ? 'bg-violet-700 text-white' : 'bg-white border border-[#E8E3F2] text-[#5B4F73]'}`}>
                    {copy.categories[cat]}
                  </button>
                ))}
              </div>
              <div className="relative md:w-64 shrink-0">
                <Search className="w-4 h-4 text-[#6D5F8A] absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input type="search" value={searchQuery} onChange={(e) => setSearchQuery(e.target.value)} placeholder={copy.searchRooms} className="w-full min-h-[40px] pl-9 pr-4 rounded-xl bg-white border border-[#E8E3F2] text-xs" />
              </div>
            </div>

            {visibleRooms.length === 0 ? (
              <div className="bg-white border border-[#E8E3F2] rounded-3xl p-10 text-center">
                <div className="w-14 h-14 rounded-2xl bg-violet-100 text-violet-700 flex items-center justify-center mx-auto mb-4"><Mic2 className="w-7 h-7" /></div>
                <h2 className="font-display text-lg font-bold mb-1">{copy.noRoomsTitle}</h2>
                <p className="text-sm text-[#6D5F8A] mb-6 max-w-md mx-auto">{copy.noRoomsDesc}</p>
                <button type="button" onClick={() => setShowCreateModal(true)} className="min-h-[44px] px-6 rounded-xl bg-violet-700 hover:bg-violet-800 text-white text-sm font-semibold inline-flex items-center gap-2 cursor-pointer">
                  <Plus className="w-4 h-4" />{copy.createRoom}
                </button>
              </div>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                {visibleRooms.map((room) => <RoomCard key={room.id} room={room} copy={copy} onJoin={handleJoinRoom} />)}
              </div>
            )}
          </div>
        )}

        {activeTab === 'wallet' && <WalletView user={profile} packages={packages} copy={copy} lang={lang} />}
        {activeTab === 'official' && <OfficialView user={profile} copy={copy} lang={lang} />}
        {activeTab === 'profile' && <ProfileView user={profile} copy={copy} lang={lang} onChangeLang={handleChangeLang} onSignOut={() => void signOut(auth)} />}
        {activeTab === 'admin' && isAdmin && <AdminPanelView currentAdmin={profile} rooms={rooms} gifts={gifts} packages={packages} copy={copy} lang={lang} />}
      </main>

      <nav className={`md:hidden fixed bottom-0 left-0 right-0 z-30 h-16 pb-safe bg-white/95 backdrop-blur-md border-t border-[#E8E3F2] grid ${navItems.length === 5 ? 'grid-cols-5' : 'grid-cols-4'}`}>
        {navItems.map((item) => {
          const Icon = item.icon;
          const active = activeTab === item.id;
          return (
            <button key={item.id} type="button" onClick={() => setActiveTab(item.id)} className={`min-h-[44px] flex flex-col items-center justify-center gap-0.5 cursor-pointer ${active ? 'text-violet-700' : 'text-[#6D5F8A]'}`}>
              <Icon className="w-5 h-5" />
              <span className="text-[10px] font-semibold tracking-tight">{item.label}</span>
            </button>
          );
        })}
      </nav>

      {showCreateModal && (
        <CreateRoomModal
          copy={copy}
          lang={lang}
          onClose={() => setShowCreateModal(false)}
          onSubmit={async (input) => {
            const id = await createRoom(profile, input);
            setShowCreateModal(false);
            setActiveRoom({
              id,
              ...input,
              ownerId: profile.uid,
              ownerName: profile.displayName,
              ownerUniqueId: profile.uniqueId,
              ownerPhoto: profile.photoURL,
              ownerOfficial: profile.isOfficial,
              ownerVipTier: profile.vipTier,
              adminUids: [],
              listenerCount: 1,
              announcement: input.announcement || 'Welcome! Open room — no kick-out & no mute.',
              status: 'active',
              createdAt: profile.createdAt,
              updatedAt: profile.updatedAt,
            });
          }}
        />
      )}

      {lockedRoom && (
        <div className="fixed inset-0 z-50 bg-black/55 flex items-center justify-center p-4">
          <div className="w-full max-w-sm bg-white rounded-3xl p-6 shadow-xl">
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center gap-2 text-violet-800"><Lock className="w-5 h-5" /><h2 className="font-display text-lg font-bold">{lockedRoom.title}</h2></div>
              <button type="button" onClick={() => setLockedRoom(null)} className="min-w-[36px] min-h-[36px] rounded-xl flex items-center justify-center hover:bg-[#F5F3FF] cursor-pointer"><X className="w-5 h-5" /></button>
            </div>
            <p className="text-xs text-[#6D5F8A] mb-4">{copy.enterPasscode}</p>
            <form onSubmit={(e) => { e.preventDefault(); if (passcodeInput.trim() === lockedRoom.accessCode) { setActiveRoom(lockedRoom); setLockedRoom(null); } else { setPasscodeError(copy.wrongPasscode); } }} className="space-y-3">
              <input type="text" inputMode="numeric" maxLength={4} value={passcodeInput} onChange={(e) => setPasscodeInput(e.target.value.replace(/\D/g, '').slice(0, 4))} placeholder="0000" className="w-full min-h-[46px] px-4 rounded-xl border border-[#DDD6FE] bg-[#FAF9FC] text-center font-mono text-lg tracking-widest" autoFocus />
              {passcodeError && <p className="text-xs text-rose-700">{passcodeError}</p>}
              <button type="submit" className="w-full min-h-[44px] rounded-xl bg-violet-700 hover:bg-violet-800 text-white text-sm font-semibold cursor-pointer">{copy.joinRoom}</button>
            </form>
          </div>
        </div>
      )}

      {activeRoom && <VoiceRoomView room={activeRoom} currentUser={profile} gifts={gifts} copy={copy} lang={lang} onLeave={() => setActiveRoom(null)} onGoWallet={() => setActiveTab('wallet')} />}
    </div>
  );
}

export default function App() {
  return (
    <ErrorBoundary>
      <AchatApp />
    </ErrorBoundary>
  );
}
