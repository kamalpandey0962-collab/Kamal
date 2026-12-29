import { useEffect, useMemo, useRef, useState } from 'react';
import {
  collection,
  doc,
  limit,
  onSnapshot,
  query,
  where,
} from 'firebase/firestore';
import {
  ArrowLeft,
  Coins,
  Crown,
  Dices,
  Gift,
  LogOut,
  Mic2,
  Palette,
  Send,
  Shield,
  Users,
  X,
} from 'lucide-react';
import type { Copy } from '../i18n';
import type {
  GiftEvent,
  GiftItem,
  Language,
  Room,
  RoomMessage,
  RoomSeat,
  RoomTheme,
  UserPublic,
} from '../types';
import {
  QUICK_GREETINGS,
  ROOM_THEMES,
  TRUTH_DARE_PROMPTS,
} from '../lib/constants';
import {
  bumpRoomListeners,
  leaveSeat,
  sendGiftInRoom,
  sendRoomMessage,
  setSeatSpeaking,
  takeSeat,
  toggleRoomAdminRole,
  updateRoomTheme,
} from '../lib/dataService';
import {
  db,
  handleFirestoreError,
  OperationType,
  SCHEMA_LIMITS,
} from '../lib/firebase';
import { Avatar, OfficialMark } from './Avatar';
import { GiftIcon } from './GiftIcon';

interface VoiceRoomViewProps {
  room: Room;
  currentUser: UserPublic;
  gifts: GiftItem[];
  copy: Copy;
  lang: Language;
  onLeave: () => void;
  onGoWallet: () => void;
}

export function VoiceRoomView({
  room: initialRoom,
  currentUser,
  gifts,
  copy,
  lang,
  onLeave,
  onGoWallet,
}: VoiceRoomViewProps) {
  const [room, setRoom] = useState<Room>(initialRoom);
  const [seats, setSeats] = useState<RoomSeat[]>([]);
  const [messages, setMessages] = useState<RoomMessage[]>([]);
  const [chatInput, setChatInput] = useState('');
  const [activeGiftEvent, setActiveGiftEvent] = useState<GiftEvent | null>(null);
  const [showGiftSheet, setShowGiftSheet] = useState(false);
  const [selectedRecipient, setSelectedRecipient] = useState<{
    uid: string;
    displayName: string;
  }>({ uid: initialRoom.ownerId, displayName: initialRoom.ownerName });
  const [showThemeSheet, setShowThemeSheet] = useState(false);
  const [announcementDraft, setAnnouncementDraft] = useState(initialRoom.announcement);
  const [inspectedSeat, setInspectedSeat] = useState<RoomSeat | null>(null);
  const [liveVoiceOn, setLiveVoiceOn] = useState(false);
  const [localSpeaking, setLocalSpeaking] = useState(false);
  const [toast, setToast] = useState('');
  const [sendingGift, setSendingGift] = useState(false);

  const chatEndRef = useRef<HTMLDivElement | null>(null);
  const seenGiftIdsRef = useRef<Set<string>>(new Set());
  const initialGiftLoadDoneRef = useRef(false);
  const audioStreamRef = useRef<MediaStream | null>(null);
  const audioCtxRef = useRef<AudioContext | null>(null);
  const rafRef = useRef<number | null>(null);
  const lastSpeakingSentRef = useRef<boolean>(false);

  const isOwner = currentUser.uid === room.ownerId;
  const isRoomAdmin = isOwner || room.adminUids.includes(currentUser.uid);

  const mySeat = useMemo(
    () => seats.find((s) => s.occupantUid === currentUser.uid) || null,
    [seats, currentUser.uid],
  );

  const showToast = (msg: string) => {
    setToast(msg);
    window.setTimeout(() => setToast(''), 2800);
  };

  useEffect(() => {
    void bumpRoomListeners(initialRoom.id, 1);
    return () => {
      void bumpRoomListeners(initialRoom.id, -1);
    };
  }, [initialRoom.id]);

  useEffect(() => {
    const unsub = onSnapshot(
      doc(db, 'rooms', initialRoom.id),
      (snap) => {
        if (snap.exists()) {
          const next = snap.data() as Room;
          setRoom(next);
          setAnnouncementDraft(next.announcement);
        }
      },
      (err) => handleFirestoreError(err, OperationType.GET, `rooms/${initialRoom.id}`),
    );
    return unsub;
  }, [initialRoom.id]);

  useEffect(() => {
    const q = query(
      collection(db, 'rooms', initialRoom.id, 'seats'),
      where('seatIndex', '>=', 0),
      limit(8),
    );
    const unsub = onSnapshot(
      q,
      (snap) => {
        const list = snap.docs.map((d) => d.data() as RoomSeat);
        list.sort((a, b) => a.seatIndex - b.seatIndex);
        setSeats(list);
      },
      (err) => handleFirestoreError(err, OperationType.LIST, `rooms/${initialRoom.id}/seats`),
    );
    return unsub;
  }, [initialRoom.id]);

  useEffect(() => {
    const q = query(
      collection(db, 'rooms', initialRoom.id, 'messages'),
      where('roomId', '==', initialRoom.id),
      limit(60),
    );
    const unsub = onSnapshot(
      q,
      (snap) => {
        const list = snap.docs.map((d) => d.data() as RoomMessage);
        list.sort((a, b) => (a.createdAt?.toMillis?.() || 0) - (b.createdAt?.toMillis?.() || 0));
        setMessages(list);
      },
      (err) => handleFirestoreError(err, OperationType.LIST, `rooms/${initialRoom.id}/messages`),
    );
    return unsub;
  }, [initialRoom.id]);

  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages.length]);

  useEffect(() => {
    const q = query(
      collection(db, 'rooms', initialRoom.id, 'giftEvents'),
      where('roomId', '==', initialRoom.id),
      limit(20),
    );
    const unsub = onSnapshot(
      q,
      (snap) => {
        if (!initialGiftLoadDoneRef.current) {
          snap.docs.forEach((d) => seenGiftIdsRef.current.add(d.id));
          initialGiftLoadDoneRef.current = true;
          return;
        }
        snap.docChanges().forEach((chg) => {
          if (chg.type === 'added' && !seenGiftIdsRef.current.has(chg.doc.id)) {
            seenGiftIdsRef.current.add(chg.doc.id);
            const ev = chg.doc.data() as GiftEvent;
            setActiveGiftEvent(ev);
            window.setTimeout(() => {
              setActiveGiftEvent((prev) => (prev?.id === ev.id ? null : prev));
            }, 3400);
          }
        });
      },
      (err) => handleFirestoreError(err, OperationType.LIST, `rooms/${initialRoom.id}/giftEvents`),
    );
    return unsub;
  }, [initialRoom.id]);

  const stopLiveVoice = () => {
    if (rafRef.current) {
      cancelAnimationFrame(rafRef.current);
      rafRef.current = null;
    }
    if (audioStreamRef.current) {
      audioStreamRef.current.getTracks().forEach((t) => t.stop());
      audioStreamRef.current = null;
    }
    if (audioCtxRef.current) {
      void audioCtxRef.current.close();
      audioCtxRef.current = null;
    }
    setLiveVoiceOn(false);
    setLocalSpeaking(false);
    if (mySeat && lastSpeakingSentRef.current) {
      lastSpeakingSentRef.current = false;
      void setSeatSpeaking(room.id, mySeat.seatIndex, false);
    }
  };

  useEffect(() => {
    return () => {
      stopLiveVoice();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const startLiveVoice = async () => {
    if (!mySeat) {
      showToast(lang === 'hi' ? 'पहले किसी खाली माइक सीट पर बैठें।' : 'Take an open mic seat first.');
      return;
    }
    if (liveVoiceOn) return;
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      const ctx = new AudioCtx();
      const source = ctx.createMediaStreamSource(stream);
      const analyser = ctx.createAnalyser();
      analyser.fftSize = 256;
      source.connect(analyser);

      audioStreamRef.current = stream;
      audioCtxRef.current = ctx;
      setLiveVoiceOn(true);

      const data = new Uint8Array(analyser.frequencyBinCount);
      let lastSyncTime = 0;

      const tick = () => {
        analyser.getByteFrequencyData(data);
        let sum = 0;
        for (let i = 0; i < data.length; i++) sum += data[i];
        const speaking = sum / data.length > 24;
        setLocalSpeaking(speaking);

        const now = Date.now();
        if (speaking !== lastSpeakingSentRef.current && now - lastSyncTime > 900) {
          lastSpeakingSentRef.current = speaking;
          lastSyncTime = now;
          void setSeatSpeaking(room.id, mySeat.seatIndex, speaking);
        }
        rafRef.current = requestAnimationFrame(tick);
      };
      tick();
    } catch {
      showToast(lang === 'hi' ? 'माइक्रोफ़ोन अनुमति उपलब्ध नहीं है।' : 'Microphone permission was not granted.');
    }
  };

  const handleSeatClick = async (seat: RoomSeat) => {
    if (!seat.occupantUid) {
      try {
        if (mySeat && mySeat.seatIndex !== seat.seatIndex) {
          stopLiveVoice();
          await leaveSeat(room.id, mySeat.seatIndex);
        }
        await takeSeat(room, seat.seatIndex, currentUser);
      } catch (err) {
        if (err instanceof Error && err.message === 'SEAT_OCCUPIED') {
          showToast(lang === 'hi' ? 'यह सीट अभी किसी और ने ले ली है।' : 'That seat was just taken.');
        }
      }
      return;
    }
    setInspectedSeat(seat);
  };

  const handleVoluntaryLeaveSeat = async () => {
    if (!mySeat) return;
    stopLiveVoice();
    await leaveSeat(room.id, mySeat.seatIndex);
  };

  const handleSendChat = async (e?: React.FormEvent) => {
    e?.preventDefault();
    const trimmed = chatInput.trim();
    if (!trimmed) return;
    setChatInput('');
    await sendRoomMessage(room.id, currentUser, trimmed, 'chat');
  };

  const handleTruthDare = async () => {
    const bank = TRUTH_DARE_PROMPTS[lang];
    const prompt = bank[Math.floor(Math.random() * bank.length)];
    await sendRoomMessage(room.id, currentUser, prompt, 'truth_dare');
  };

  const handleSendGift = async (gift: GiftItem) => {
    if (sendingGift) return;
    if (currentUser.coins < gift.coins) {
      showToast(copy.insufficientCoins);
      return;
    }
    setSendingGift(true);
    try {
      await sendGiftInRoom(room.id, currentUser, selectedRecipient, gift);
      showToast(copy.giftSentSuccess);
      setShowGiftSheet(false);
    } catch (err) {
      if (err instanceof Error && err.message === 'INSUFFICIENT_COINS') {
        showToast(copy.insufficientCoins);
      }
    } finally {
      setSendingGift(false);
    }
  };

  const theme = ROOM_THEMES[room.theme] || ROOM_THEMES.royal;
  const activeGifts = gifts.filter((g) => g.active);

  const seatRecipients = useMemo(() => {
    const map = new Map<string, { uid: string; displayName: string }>();
    map.set(room.ownerId, { uid: room.ownerId, displayName: room.ownerName });
    seats.filter((s) => s.occupantUid).forEach((s) => {
      map.set(s.occupantUid, { uid: s.occupantUid, displayName: s.occupantName });
    });
    return Array.from(map.values());
  }, [seats, room.ownerId, room.ownerName]);

  const orderedSeats = useMemo(() => {
    const list: RoomSeat[] = [];
    for (let i = 0; i < room.maxSeats; i++) {
      const found = seats.find((s) => s.seatIndex === i);
      list.push(
        found || {
          seatIndex: i,
          occupantUid: '',
          occupantName: '',
          occupantUniqueId: '',
          occupantPhoto: '',
          occupantOfficial: false,
          occupantVipTier: 0,
          isSpeaking: false,
          role: 'guest',
          updatedAt: room.updatedAt,
        },
      );
    }
    return list;
  }, [seats, room.maxSeats, room.updatedAt]);

  return (
    <div className={`fixed inset-0 z-40 ${theme.canvasClass} text-white flex flex-col overflow-hidden`}>
      <header className="px-4 sm:px-6 py-3 flex items-center justify-between gap-3 bg-black/20 backdrop-blur-md border-b border-white/10 shrink-0">
        <div className="flex items-center gap-3 min-w-0">
          <button
            type="button"
            onClick={() => { stopLiveVoice(); onLeave(); }}
            aria-label={copy.leaveRoom}
            className="min-w-[40px] min-h-[40px] rounded-xl bg-white/10 hover:bg-white/20 flex items-center justify-center cursor-pointer shrink-0"
          >
            <ArrowLeft className="w-5 h-5" />
          </button>
          <div className="min-w-0">
            <h1 className="font-display text-sm sm:text-base font-bold truncate">{room.title}</h1>
            <p className="text-[11px] text-white/80 flex items-center gap-1.5 truncate">
              <span>{copy.categories[room.category] || room.category}</span>
              <span aria-hidden="true">·</span>
              <span className="inline-flex items-center gap-1 font-mono tabular-nums">
                <Users className="w-3 h-3" />
                {room.listenerCount} {copy.listeners}
              </span>
            </p>
          </div>
        </div>
        <div className="flex items-center gap-2 shrink-0">
          {isRoomAdmin && (
            <button
              type="button"
              onClick={() => setShowThemeSheet(true)}
              className="min-h-[38px] px-3 rounded-xl bg-white/15 hover:bg-white/25 text-xs font-semibold flex items-center gap-1.5 cursor-pointer whitespace-nowrap"
            >
              <Palette className="w-4 h-4" />
              <span className="hidden sm:inline">{copy.customizeBg}</span>
            </button>
          )}
          <button
            type="button"
            onClick={() => { stopLiveVoice(); onLeave(); }}
            className="min-h-[38px] px-3 rounded-xl bg-white/15 hover:bg-white/25 text-xs font-semibold flex items-center gap-1.5 cursor-pointer whitespace-nowrap"
          >
            <LogOut className="w-4 h-4" />
            <span className="hidden sm:inline">{copy.leaveRoom}</span>
          </button>
        </div>
      </header>

      <div className="flex-1 min-h-0 flex flex-col lg:flex-row max-w-7xl w-full mx-auto">
        <section className="lg:w-[56%] p-4 sm:p-6 flex flex-col justify-between overflow-y-auto">
          <div>
            <div className="bg-white/10 backdrop-blur-xs rounded-2xl px-4 py-2.5 mb-5 flex items-center justify-between gap-3">
              <p className="text-xs text-white/95 leading-relaxed line-clamp-2">{room.announcement}</p>
              <span className="text-[11px] font-mono text-violet-200 shrink-0 hidden sm:inline">{room.ownerUniqueId}</span>
            </div>

            <div className={`grid gap-3 sm:gap-5 ${room.maxSeats === 4 ? 'grid-cols-2 max-w-md mx-auto' : 'grid-cols-3 sm:grid-cols-4'}`}>
              {orderedSeats.map((seat) => {
                const occupied = Boolean(seat.occupantUid);
                const isMe = seat.occupantUid === currentUser.uid;
                const speaking = isMe ? localSpeaking : seat.isSpeaking;
                const seatIsOwner = seat.occupantUid === room.ownerId;
                const seatIsAdmin = occupied && !seatIsOwner && room.adminUids.includes(seat.occupantUid);

                return (
                  <button
                    key={seat.seatIndex}
                    type="button"
                    onClick={() => handleSeatClick(seat)}
                    className={`rounded-2xl p-3 flex flex-col items-center justify-center gap-2 transition-transform active:scale-[0.97] cursor-pointer min-h-[112px] ${
                      occupied ? 'bg-white/12 hover:bg-white/18' : 'bg-white/6 hover:bg-white/12 border border-dashed border-white/25'
                    }`}
                  >
                    {occupied ? (
                      <>
                        <Avatar
                          src={seat.occupantPhoto}
                          name={seat.occupantName}
                          size="lg"
                          vipTier={seat.occupantVipTier}
                          isOfficial={seat.occupantOfficial}
                          speaking={speaking}
                        />
                        <div className="w-full text-center min-w-0">
                          <p className="text-xs font-semibold truncate text-white">{seat.occupantName}</p>
                          <p className="text-[10px] text-white/75 flex items-center justify-center gap-1 mt-0.5">
                            {seatIsOwner && <Crown className="w-3 h-3 text-amber-300" />}
                            {seatIsAdmin && <Shield className="w-3 h-3 text-sky-300" />}
                            <span>{seatIsOwner ? copy.roleOwner : seatIsAdmin ? copy.roleAdmin : `#${seat.seatIndex + 1}`}</span>
                          </p>
                        </div>
                      </>
                    ) : (
                      <>
                        <div className="w-12 h-12 rounded-full bg-white/10 flex items-center justify-center text-white/70">
                          <Mic2 className="w-5 h-5" />
                        </div>
                        <span className="text-[11px] font-medium text-white/80">
                          {copy.takeSeat} #{seat.seatIndex + 1}
                        </span>
                      </>
                    )}
                  </button>
                );
              })}
            </div>
          </div>

          <div className="mt-5 pt-4 border-t border-white/10 flex flex-wrap items-center justify-between gap-3">
            <div className="text-xs text-white/80">{copy.noKickPolicy}</div>
            <div className="flex items-center gap-2">
              {mySeat ? (
                <>
                  {!liveVoiceOn ? (
                    <button
                      type="button"
                      onClick={startLiveVoice}
                      className="min-h-[42px] px-4 rounded-xl bg-white text-violet-900 hover:bg-violet-50 text-xs font-bold flex items-center gap-2 cursor-pointer"
                    >
                      <Mic2 className="w-4 h-4" />
                      {copy.enableLiveVoice}
                    </button>
                  ) : (
                    <span className="min-h-[42px] px-4 rounded-xl bg-white/15 text-white text-xs font-semibold flex items-center gap-2">
                      <Mic2 className="w-4 h-4 text-amber-300" />
                      {copy.liveVoiceActive}
                    </span>
                  )}
                  <button
                    type="button"
                    onClick={handleVoluntaryLeaveSeat}
                    className="min-h-[42px] px-4 rounded-xl bg-white/15 hover:bg-white/25 text-white text-xs font-semibold cursor-pointer"
                  >
                    {copy.leaveSeat}
                  </button>
                </>
              ) : (
                <button
                  type="button"
                  onClick={() => {
                    const empty = orderedSeats.find((s) => !s.occupantUid);
                    if (empty) void handleSeatClick(empty);
                  }}
                  className="min-h-[42px] px-4 rounded-xl bg-white text-violet-900 hover:bg-violet-50 text-xs font-bold flex items-center gap-2 cursor-pointer"
                >
                  <Mic2 className="w-4 h-4" />
                  {copy.takeSeat}
                </button>
              )}
            </div>
          </div>
        </section>

        <section className="lg:w-[44%] flex-1 min-h-0 flex flex-col bg-black/25 backdrop-blur-md border-t lg:border-t-0 lg:border-l border-white/10">
          <div className="px-4 py-2.5 flex items-center gap-2 overflow-x-auto no-scrollbar border-b border-white/10 shrink-0">
            <button
              type="button"
              onClick={handleTruthDare}
              className="min-h-[34px] px-3 rounded-lg bg-amber-400 text-[#2E1065] text-xs font-bold flex items-center gap-1.5 whitespace-nowrap shrink-0 cursor-pointer hover:bg-amber-300"
            >
              <Dices className="w-3.5 h-3.5" />
              {copy.truthOrDare}
            </button>
            {QUICK_GREETINGS[lang].map((greet) => (
              <button
                key={greet}
                type="button"
                onClick={() => void sendRoomMessage(room.id, currentUser, greet, 'chat')}
                className="min-h-[34px] px-3 rounded-lg bg-white/12 hover:bg-white/20 text-xs text-white whitespace-nowrap shrink-0 cursor-pointer"
              >
                {greet}
              </button>
            ))}
          </div>

          <div className="flex-1 overflow-y-auto px-4 py-3 space-y-2.5">
            {messages.map((m) => (
              <div
                key={m.id}
                className={`rounded-2xl px-3.5 py-2 text-xs leading-relaxed ${
                  m.type === 'gift'
                    ? 'bg-gradient-to-r from-amber-500/25 to-fuchsia-500/25 border border-amber-300/30'
                    : m.type === 'truth_dare'
                      ? 'bg-violet-500/35 border border-violet-300/35'
                      : m.type === 'system'
                        ? 'bg-white/8 text-white/80 italic'
                        : 'bg-white/10'
                }`}
              >
                {m.type !== 'system' && (
                  <div className="flex items-center gap-1.5 mb-0.5">
                    <span className="font-semibold text-white">{m.senderName}</span>
                    {m.senderOfficial && <span className="text-[10px] text-amber-200 font-semibold">Official</span>}
                    {m.senderVipTier > 0 && <span className="text-[10px] text-fuchsia-200 font-semibold">VIP{m.senderVipTier}</span>}
                  </div>
                )}
                <p className="text-white/95 break-words">{m.text}</p>
              </div>
            ))}
            <div ref={chatEndRef} />
          </div>

          <form onSubmit={handleSendChat} className="p-3 pb-safe border-t border-white/10 flex items-center gap-2 bg-black/20 shrink-0">
            <input
              type="text"
              maxLength={SCHEMA_LIMITS.MESSAGE_MAX}
              value={chatInput}
              onChange={(e) => setChatInput(e.target.value)}
              placeholder={copy.typeMessage}
              className="flex-1 min-h-[44px] px-4 rounded-xl bg-white/12 border border-white/15 text-sm text-white placeholder:text-white/60 focus:outline-none focus:ring-2 focus:ring-violet-300/50"
            />
            <button
              type="button"
              onClick={() => setShowGiftSheet(true)}
              aria-label={copy.sendGift}
              className="min-w-[44px] min-h-[44px] rounded-xl bg-gradient-to-br from-amber-400 to-pink-500 text-[#2E1065] flex items-center justify-center cursor-pointer shrink-0"
            >
              <Gift className="w-5 h-5" />
            </button>
            <button
              type="submit"
              aria-label={copy.send}
              className="min-w-[44px] min-h-[44px] rounded-xl bg-white text-violet-900 flex items-center justify-center cursor-pointer shrink-0"
            >
              <Send className="w-4 h-4" />
            </button>
          </form>
        </section>
      </div>

      {activeGiftEvent && (
        <div aria-live="polite" className="fixed inset-0 z-50 pointer-events-none flex items-center justify-center p-6">
          <div className="relative animate-gift-pop flex flex-col items-center">
            <span className="absolute -left-10 -top-6 animate-gift-particle" style={{ ['--tx' as string]: '-48px' }}>
              <GiftIcon icon={activeGiftEvent.giftIcon} className="w-7 h-7" color={activeGiftEvent.giftColor} />
            </span>
            <span className="absolute -right-10 -top-4 animate-gift-particle" style={{ ['--tx' as string]: '46px' }}>
              <GiftIcon icon={activeGiftEvent.giftIcon} className="w-7 h-7" color={activeGiftEvent.giftColor} />
            </span>
            <div className="w-24 h-24 rounded-full bg-white/95 shadow-2xl flex items-center justify-center mb-3">
              <GiftIcon icon={activeGiftEvent.giftIcon} className="w-12 h-12" color={activeGiftEvent.giftColor} />
            </div>
            <div className="rounded-2xl bg-[#2E1065]/95 border border-amber-300/60 px-5 py-2.5 text-center shadow-xl">
              <p className="text-xs font-bold text-amber-300">
                {lang === 'hi' ? activeGiftEvent.giftNameHi : activeGiftEvent.giftName} · {activeGiftEvent.coins} Coins
              </p>
              <p className="text-sm font-semibold text-white mt-0.5">
                {activeGiftEvent.senderName} → {activeGiftEvent.recipientName}
              </p>
            </div>
          </div>
        </div>
      )}

      {toast && (
        <div className="fixed top-20 left-1/2 -translate-x-1/2 z-50 bg-[#1E1433]/95 text-white text-xs font-semibold px-4 py-2.5 rounded-xl shadow-lg border border-white/15">
          {toast}
        </div>
      )}

      {inspectedSeat && (
        <div className="fixed inset-0 z-50 bg-black/55 flex items-end sm:items-center justify-center p-0 sm:p-4">
          <div className="w-full sm:max-w-sm bg-white text-[#1E1433] rounded-t-3xl sm:rounded-3xl p-6 shadow-xl">
            <div className="flex items-start justify-between mb-4">
              <div className="flex items-center gap-3">
                <Avatar src={inspectedSeat.occupantPhoto} name={inspectedSeat.occupantName} size="lg" vipTier={inspectedSeat.occupantVipTier} isOfficial={inspectedSeat.occupantOfficial} />
                <div>
                  <h3 className="font-display text-lg font-bold leading-tight">{inspectedSeat.occupantName}</h3>
                  <p className="text-xs font-mono text-[#6D5F8A]">{inspectedSeat.occupantUniqueId}</p>
                  {inspectedSeat.occupantOfficial && <div className="mt-1"><OfficialMark compact /></div>}
                </div>
              </div>
              <button type="button" onClick={() => setInspectedSeat(null)} className="min-w-[36px] min-h-[36px] rounded-xl flex items-center justify-center hover:bg-[#F5F3FF] cursor-pointer">
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="space-y-2.5">
              <button
                type="button"
                onClick={() => {
                  setSelectedRecipient({ uid: inspectedSeat.occupantUid, displayName: inspectedSeat.occupantName });
                  setInspectedSeat(null);
                  setShowGiftSheet(true);
                }}
                className="w-full min-h-[44px] rounded-xl bg-violet-700 hover:bg-violet-800 text-white text-sm font-semibold flex items-center justify-center gap-2 cursor-pointer"
              >
                <Gift className="w-4 h-4" />
                {copy.sendGift}
              </button>
              {isOwner && inspectedSeat.occupantUid !== room.ownerId && (
                <button
                  type="button"
                  onClick={async () => {
                    const alreadyAdmin = room.adminUids.includes(inspectedSeat.occupantUid);
                    await toggleRoomAdminRole(room, inspectedSeat.occupantUid, !alreadyAdmin, inspectedSeat.seatIndex);
                    setInspectedSeat(null);
                  }}
                  className="w-full min-h-[44px] rounded-xl border border-[#DDD6FE] text-violet-800 hover:bg-violet-50 text-sm font-semibold flex items-center justify-center gap-2 cursor-pointer"
                >
                  <Shield className="w-4 h-4" />
                  {room.adminUids.includes(inspectedSeat.occupantUid) ? copy.removeRoomAdmin : copy.makeRoomAdmin}
                </button>
              )}
              {inspectedSeat.occupantUid === currentUser.uid && (
                <button
                  type="button"
                  onClick={async () => { await handleVoluntaryLeaveSeat(); setInspectedSeat(null); }}
                  className="w-full min-h-[44px] rounded-xl bg-[#F5F3FF] text-[#3B2E58] text-sm font-semibold cursor-pointer"
                >
                  {copy.leaveSeat}
                </button>
              )}
            </div>
          </div>
        </div>
      )}

      {showThemeSheet && isRoomAdmin && (
        <div className="fixed inset-0 z-50 bg-black/55 flex items-end sm:items-center justify-center p-0 sm:p-4">
          <div className="w-full sm:max-w-md bg-white text-[#1E1433] rounded-t-3xl sm:rounded-3xl p-6 shadow-xl">
            <div className="flex items-center justify-between mb-4">
              <h3 className="font-display text-lg font-bold">{copy.backgroundTheme}</h3>
              <button type="button" onClick={() => setShowThemeSheet(false)} className="min-w-[36px] min-h-[36px] rounded-xl flex items-center justify-center hover:bg-[#F5F3FF] cursor-pointer">
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="grid grid-cols-3 gap-2.5 mb-4">
              {(Object.keys(ROOM_THEMES) as RoomTheme[]).map((key) => {
                const t = ROOM_THEMES[key];
                return (
                  <button
                    key={key}
                    type="button"
                    onClick={() => void updateRoomTheme(room.id, key, announcementDraft)}
                    className={`rounded-xl p-1 border-2 cursor-pointer ${room.theme === key ? 'border-violet-700' : 'border-transparent'}`}
                  >
                    <div className={`h-14 rounded-lg bg-gradient-to-br ${t.swatchClass} flex items-end p-2`}>
                      <span className="text-[11px] font-semibold text-white truncate">{lang === 'hi' ? t.nameHi : t.name}</span>
                    </div>
                  </button>
                );
              })}
            </div>
            <label className="block text-xs font-semibold text-[#3B2E58] mb-1">{copy.announcementLabel}</label>
            <input
              type="text"
              maxLength={SCHEMA_LIMITS.ROOM_ANNOUNCEMENT_MAX}
              value={announcementDraft}
              onChange={(e) => setAnnouncementDraft(e.target.value)}
              className="w-full min-h-[42px] px-3.5 rounded-xl border border-[#DDD6FE] bg-[#FAF9FC] text-sm mb-4"
            />
            <button
              type="button"
              onClick={async () => { await updateRoomTheme(room.id, room.theme, announcementDraft); setShowThemeSheet(false); }}
              className="w-full min-h-[44px] rounded-xl bg-violet-700 hover:bg-violet-800 text-white text-sm font-semibold cursor-pointer"
            >
              {copy.save}
            </button>
          </div>
        </div>
      )}

      {showGiftSheet && (
        <div className="fixed inset-0 z-50 bg-black/55 flex items-end sm:items-center justify-center p-0 sm:p-4">
          <div className="w-full sm:max-w-lg bg-white text-[#1E1433] rounded-t-3xl sm:rounded-3xl p-6 shadow-xl max-h-[85vh] overflow-y-auto">
            <div className="flex items-center justify-between mb-4">
              <div>
                <h3 className="font-display text-lg font-bold">{copy.sendGift}</h3>
                <button
                  type="button"
                  onClick={() => { setShowGiftSheet(false); onLeave(); onGoWallet(); }}
                  className="text-xs font-mono font-semibold text-violet-700 inline-flex items-center gap-1 mt-0.5 cursor-pointer hover:underline tabular-nums"
                >
                  <Coins className="w-3.5 h-3.5" />
                  {currentUser.coins.toLocaleString()} coins
                </button>
              </div>
              <button type="button" onClick={() => setShowGiftSheet(false)} className="min-w-[36px] min-h-[36px] rounded-xl flex items-center justify-center hover:bg-[#F5F3FF] cursor-pointer">
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="mb-4">
              <p className="text-xs font-semibold text-[#5B4F73] mb-2">{copy.selectRecipient}</p>
              <div className="flex items-center gap-2 overflow-x-auto no-scrollbar pb-1">
                {seatRecipients.map((rec) => (
                  <button
                    key={rec.uid}
                    type="button"
                    onClick={() => setSelectedRecipient(rec)}
                    className={`min-h-[36px] px-3 rounded-lg text-xs font-semibold whitespace-nowrap shrink-0 cursor-pointer border ${
                      selectedRecipient.uid === rec.uid ? 'bg-violet-700 text-white border-violet-700' : 'bg-[#FAF9FC] text-[#3B2E58] border-[#E8E3F2]'
                    }`}
                  >
                    {rec.displayName}
                  </button>
                ))}
              </div>
            </div>
            {activeGifts.length === 0 ? (
              <p className="text-sm text-[#6D5F8A] py-8 text-center">
                {lang === 'hi' ? 'अभी कोई गिफ्ट उपलब्ध नहीं है।' : 'No gifts available yet. An admin can seed starter gifts.'}
              </p>
            ) : (
              <div className="grid grid-cols-3 sm:grid-cols-4 gap-2.5">
                {activeGifts.map((gift) => (
                  <button
                    key={gift.id}
                    type="button"
                    disabled={sendingGift}
                    onClick={() => handleSendGift(gift)}
                    className="rounded-2xl border border-[#EDE9FE] hover:border-violet-400 bg-[#FAF9FC] hover:bg-violet-50 p-3 flex flex-col items-center gap-1.5 cursor-pointer"
                  >
                    <GiftIcon icon={gift.icon} className="w-7 h-7" color={gift.color} />
                    <span className="text-[11px] font-semibold text-[#1E1433] truncate w-full text-center">
                      {lang === 'hi' ? gift.nameHi : gift.name}
                    </span>
                    <span className="text-[11px] font-mono tabular-nums text-violet-700 font-semibold">{gift.coins}</span>
                  </button>
                ))}
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
