import type { User } from 'firebase/auth';
import {
  collection,
  deleteDoc,
  doc,
  getDoc,
  getDocs,
  runTransaction,
  serverTimestamp,
  setDoc,
  Timestamp,
  updateDoc,
  writeBatch,
} from 'firebase/firestore';
import type {
  CoinPackage,
  GiftItem,
  Language,
  OfficialApplication,
  ReportCategory,
  Room,
  RoomCategory,
  RoomTheme,
  SupportReport,
  UserPublic,
  VipTier,
} from '../types';
import {
  generateDocId,
  makeUniqueId,
  STARTER_GIFTS,
  STARTER_PACKAGES,
  VIP_TIERS,
} from './constants';
import {
  BOOTSTRAPPED_ADMIN_EMAIL,
  db,
  handleFirestoreError,
  OperationType,
  SCHEMA_LIMITS,
} from './firebase';

function clip(val: string, max: number): string {
  return val.trim().slice(0, max);
}

export async function ensureUserProfile(
  fbUser: User,
  defaultLang: Language,
): Promise<{ profile: UserPublic; isAdmin: boolean }> {
  const pubRef = doc(db, 'usersPublic', fbUser.uid);
  const privRef = doc(db, 'usersPrivate', fbUser.uid);
  const adminRef = doc(db, 'admins', fbUser.uid);

  try {
    const pubSnap = await getDoc(pubRef);
    let profile: UserPublic;

    if (!pubSnap.exists()) {
      const now = serverTimestamp();
      const displayName =
        clip(
          fbUser.displayName ||
            (fbUser.phoneNumber
              ? `User ${fbUser.phoneNumber.slice(-4)}`
              : 'Achat Friend'),
          SCHEMA_LIMITS.DISPLAY_NAME_MAX,
        ) || 'Achat Friend';
      const photoURL = clip(fbUser.photoURL || '', SCHEMA_LIMITS.PHOTO_URL_MAX);
      const uniqueId = makeUniqueId(fbUser.uid);

      const batch = writeBatch(db);
      batch.set(pubRef, {
        uid: fbUser.uid,
        uniqueId,
        displayName,
        photoURL,
        bio: '',
        language: defaultLang,
        isOfficial: false,
        officialCategory: '',
        vipTier: 0,
        coins: 100,
        giftsSent: 0,
        giftsReceived: 0,
        createdAt: now,
        updatedAt: now,
      });
      batch.set(privRef, {
        uid: fbUser.uid,
        email: clip(fbUser.email || '', 160),
        phone: clip(fbUser.phoneNumber || '', 32),
        createdAt: now,
        updatedAt: now,
      });
      await batch.commit();

      const freshSnap = await getDoc(pubRef);
      profile = freshSnap.data() as UserPublic;
    } else {
      profile = pubSnap.data() as UserPublic;
    }

    let isAdmin = false;
    try {
      const adminSnap = await getDoc(adminRef);
      if (adminSnap.exists()) {
        isAdmin = true;
      } else if (
        fbUser.emailVerified &&
        fbUser.email === BOOTSTRAPPED_ADMIN_EMAIL
      ) {
        await setDoc(adminRef, {
          uid: fbUser.uid,
          email: clip(fbUser.email, 160),
          createdAt: serverTimestamp(),
        });
        isAdmin = true;
      }
    } catch {
      isAdmin =
        fbUser.emailVerified && fbUser.email === BOOTSTRAPPED_ADMIN_EMAIL;
    }

    return { profile, isAdmin };
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, `usersPublic/${fbUser.uid}`);
  }
}

export async function updateUserProfile(
  uid: string,
  updates: {
    displayName: string;
    bio: string;
    photoURL: string;
    language: Language;
  },
): Promise<void> {
  try {
    await updateDoc(doc(db, 'usersPublic', uid), {
      displayName: clip(updates.displayName, SCHEMA_LIMITS.DISPLAY_NAME_MAX) || 'Achat Friend',
      bio: clip(updates.bio, SCHEMA_LIMITS.BIO_MAX),
      photoURL: clip(updates.photoURL, SCHEMA_LIMITS.PHOTO_URL_MAX),
      language: updates.language,
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, `usersPublic/${uid}`);
  }
}

export async function createRoom(
  owner: UserPublic,
  input: {
    title: string;
    category: RoomCategory;
    theme: RoomTheme;
    isPrivate: boolean;
    accessCode: string;
    maxSeats: 4 | 6 | 8;
    announcement: string;
  },
): Promise<string> {
  const roomId = generateDocId('room');
  const roomRef = doc(db, 'rooms', roomId);
  const now = serverTimestamp();

  try {
    const batch = writeBatch(db);
    batch.set(roomRef, {
      id: roomId,
      title: clip(input.title, SCHEMA_LIMITS.ROOM_TITLE_MAX),
      category: input.category,
      theme: input.theme,
      ownerId: owner.uid,
      ownerName: clip(owner.displayName, SCHEMA_LIMITS.DISPLAY_NAME_MAX),
      ownerUniqueId: owner.uniqueId,
      ownerPhoto: clip(owner.photoURL || '', SCHEMA_LIMITS.PHOTO_URL_MAX),
      ownerOfficial: owner.isOfficial,
      ownerVipTier: owner.vipTier,
      adminUids: [],
      isPrivate: input.isPrivate,
      accessCode: input.isPrivate ? clip(input.accessCode, 8) : '',
      maxSeats: input.maxSeats,
      listenerCount: 1,
      announcement: clip(
        input.announcement || 'Welcome! Open room — no kick-out & no mute.',
        SCHEMA_LIMITS.ROOM_ANNOUNCEMENT_MAX,
      ),
      status: 'active',
      createdAt: now,
      updatedAt: now,
    });

    for (let i = 0; i < input.maxSeats; i++) {
      const seatRef = doc(db, 'rooms', roomId, 'seats', String(i));
      batch.set(
        seatRef,
        i === 0
          ? {
              seatIndex: 0,
              occupantUid: owner.uid,
              occupantName: clip(owner.displayName, SCHEMA_LIMITS.DISPLAY_NAME_MAX),
              occupantUniqueId: owner.uniqueId,
              occupantPhoto: clip(owner.photoURL || '', SCHEMA_LIMITS.PHOTO_URL_MAX),
              occupantOfficial: owner.isOfficial,
              occupantVipTier: owner.vipTier,
              isSpeaking: false,
              role: 'owner',
              updatedAt: now,
            }
          : {
              seatIndex: i,
              occupantUid: '',
              occupantName: '',
              occupantUniqueId: '',
              occupantPhoto: '',
              occupantOfficial: false,
              occupantVipTier: 0,
              isSpeaking: false,
              role: 'guest',
              updatedAt: now,
            },
      );
    }

    const msgId = generateDocId('msg');
    batch.set(doc(db, 'rooms', roomId, 'messages', msgId), {
      id: msgId,
      roomId,
      senderId: owner.uid,
      senderName: clip(owner.displayName, SCHEMA_LIMITS.DISPLAY_NAME_MAX),
      senderUniqueId: owner.uniqueId,
      senderPhoto: clip(owner.photoURL || '', SCHEMA_LIMITS.PHOTO_URL_MAX),
      senderOfficial: owner.isOfficial,
      senderVipTier: owner.vipTier,
      type: 'system',
      text: `${owner.displayName} opened this room. Everyone is welcome — no kick-out & no mute.`,
      createdAt: now,
    });

    await batch.commit();
    return roomId;
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, `rooms/${roomId}`);
  }
}

export async function updateRoomTheme(
  roomId: string,
  theme: RoomTheme,
  announcement?: string,
): Promise<void> {
  try {
    const payload: Record<string, unknown> = {
      theme,
      updatedAt: serverTimestamp(),
    };
    if (announcement !== undefined) {
      payload.announcement = clip(announcement, SCHEMA_LIMITS.ROOM_ANNOUNCEMENT_MAX);
    }
    await updateDoc(doc(db, 'rooms', roomId), payload);
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, `rooms/${roomId}`);
  }
}

export async function toggleRoomAdminRole(
  room: Room,
  targetUid: string,
  makeAdmin: boolean,
  seatIndex?: number,
): Promise<void> {
  try {
    const nextAdmins = makeAdmin
      ? Array.from(new Set([...room.adminUids, targetUid])).slice(
          0,
          SCHEMA_LIMITS.MAX_ROOM_ADMINS,
        )
      : room.adminUids.filter((u) => u !== targetUid);

    const batch = writeBatch(db);
    batch.update(doc(db, 'rooms', room.id), {
      adminUids: nextAdmins,
      updatedAt: serverTimestamp(),
    });
    if (seatIndex !== undefined) {
      batch.update(doc(db, 'rooms', room.id, 'seats', String(seatIndex)), {
        role:
          targetUid === room.ownerId
            ? 'owner'
            : makeAdmin
              ? 'admin'
              : 'guest',
        updatedAt: serverTimestamp(),
      });
    }
    await batch.commit();
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, `rooms/${room.id}`);
  }
}

export async function takeSeat(
  room: Room,
  seatIndex: number,
  user: UserPublic,
): Promise<void> {
  const role: 'owner' | 'admin' | 'guest' =
    user.uid === room.ownerId
      ? 'owner'
      : room.adminUids.includes(user.uid)
        ? 'admin'
        : 'guest';

  try {
    await runTransaction(db, async (tx) => {
      const seatRef = doc(db, 'rooms', room.id, 'seats', String(seatIndex));
      const snap = await tx.get(seatRef);
      if (snap.exists() && snap.data().occupantUid && snap.data().occupantUid !== user.uid) {
        throw new Error('SEAT_OCCUPIED');
      }
      tx.set(seatRef, {
        seatIndex,
        occupantUid: user.uid,
        occupantName: clip(user.displayName, SCHEMA_LIMITS.DISPLAY_NAME_MAX),
        occupantUniqueId: user.uniqueId,
        occupantPhoto: clip(user.photoURL || '', SCHEMA_LIMITS.PHOTO_URL_MAX),
        occupantOfficial: user.isOfficial,
        occupantVipTier: user.vipTier,
        isSpeaking: false,
        role,
        updatedAt: serverTimestamp(),
      });
    });
  } catch (error) {
    if (error instanceof Error && error.message === 'SEAT_OCCUPIED') throw error;
    handleFirestoreError(error, OperationType.UPDATE, `rooms/${room.id}/seats/${seatIndex}`);
  }
}

export async function leaveSeat(
  roomId: string,
  seatIndex: number,
): Promise<void> {
  try {
    await updateDoc(doc(db, 'rooms', roomId, 'seats', String(seatIndex)), {
      occupantUid: '',
      occupantName: '',
      occupantUniqueId: '',
      occupantPhoto: '',
      occupantOfficial: false,
      occupantVipTier: 0,
      isSpeaking: false,
      role: 'guest',
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, `rooms/${roomId}/seats/${seatIndex}`);
  }
}

export async function setSeatSpeaking(
  roomId: string,
  seatIndex: number,
  isSpeaking: boolean,
): Promise<void> {
  try {
    await updateDoc(doc(db, 'rooms', roomId, 'seats', String(seatIndex)), {
      isSpeaking,
      updatedAt: serverTimestamp(),
    });
  } catch {
    // Non-fatal speaking level sync
  }
}

export async function sendRoomMessage(
  roomId: string,
  user: UserPublic,
  text: string,
  type: 'chat' | 'truth_dare' | 'system' = 'chat',
): Promise<void> {
  const trimmed = clip(text, SCHEMA_LIMITS.MESSAGE_MAX);
  if (!trimmed) return;
  const msgId = generateDocId('msg');
  try {
    await setDoc(doc(db, 'rooms', roomId, 'messages', msgId), {
      id: msgId,
      roomId,
      senderId: user.uid,
      senderName: clip(user.displayName, SCHEMA_LIMITS.DISPLAY_NAME_MAX),
      senderUniqueId: user.uniqueId,
      senderPhoto: clip(user.photoURL || '', SCHEMA_LIMITS.PHOTO_URL_MAX),
      senderOfficial: user.isOfficial,
      senderVipTier: user.vipTier,
      type,
      text: trimmed,
      createdAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, `rooms/${roomId}/messages/${msgId}`);
  }
}

export async function bumpRoomListeners(roomId: string, delta: 1 | -1): Promise<void> {
  try {
    await runTransaction(db, async (tx) => {
      const ref = doc(db, 'rooms', roomId);
      const snap = await tx.get(ref);
      if (!snap.exists()) return;
      const cur = Number(snap.data().listenerCount || 0);
      tx.update(ref, {
        listenerCount: Math.max(0, cur + delta),
        updatedAt: serverTimestamp(),
      });
    });
  } catch {
    // Non-fatal presence update
  }
}

export async function sendGiftInRoom(
  roomId: string,
  sender: UserPublic,
  recipient: { uid: string; displayName: string },
  gift: GiftItem,
): Promise<void> {
  const eventId = generateDocId('ge');
  const msgId = generateDocId('msg');
  const txSenderId = generateDocId('txs');
  const txRecvId = generateDocId('txr');
  const isSelf = sender.uid === recipient.uid;

  try {
    await runTransaction(db, async (tx) => {
      const senderRef = doc(db, 'usersPublic', sender.uid);
      const senderSnap = await tx.get(senderRef);
      if (!senderSnap.exists()) throw new Error('SENDER_MISSING');
      const senderData = senderSnap.data() as UserPublic;
      if (senderData.coins < gift.coins) throw new Error('INSUFFICIENT_COINS');

      const now = serverTimestamp();

      tx.update(senderRef, {
        coins: senderData.coins - gift.coins,
        giftsSent: senderData.giftsSent + 1,
        updatedAt: now,
      });

      if (!isSelf) {
        const recvRef = doc(db, 'usersPublic', recipient.uid);
        const recvSnap = await tx.get(recvRef);
        if (recvSnap.exists()) {
          const recvData = recvSnap.data() as UserPublic;
          tx.update(recvRef, {
            coins: recvData.coins + gift.coins,
            giftsReceived: recvData.giftsReceived + 1,
            updatedAt: now,
          });
          tx.set(doc(db, 'coinTransactions', txRecvId), {
            id: txRecvId,
            userId: recipient.uid,
            type: 'gift_received',
            amount: gift.coins,
            balanceAfter: recvData.coins + gift.coins,
            description: `Received ${gift.name} in room`,
            counterpartyName: clip(senderData.displayName, 60),
            relatedId: eventId,
            createdAt: now,
          });
        }
      }

      tx.set(doc(db, 'coinTransactions', txSenderId), {
        id: txSenderId,
        userId: sender.uid,
        type: 'gift_sent',
        amount: -gift.coins,
        balanceAfter: senderData.coins - gift.coins,
        description: `Sent ${gift.name} to ${recipient.displayName}`,
        counterpartyName: clip(recipient.displayName, 60),
        relatedId: eventId,
        createdAt: now,
      });

      tx.set(doc(db, 'rooms', roomId, 'giftEvents', eventId), {
        id: eventId,
        roomId,
        giftId: gift.id,
        giftName: clip(gift.name, 60),
        giftNameHi: clip(gift.nameHi, 60),
        giftIcon: clip(gift.icon, 40),
        giftColor: clip(gift.color, 20),
        coins: gift.coins,
        senderId: sender.uid,
        senderName: clip(senderData.displayName, SCHEMA_LIMITS.DISPLAY_NAME_MAX),
        recipientId: recipient.uid,
        recipientName: clip(recipient.displayName, SCHEMA_LIMITS.DISPLAY_NAME_MAX),
        createdAt: now,
      });

      tx.set(doc(db, 'rooms', roomId, 'messages', msgId), {
        id: msgId,
        roomId,
        senderId: sender.uid,
        senderName: clip(senderData.displayName, SCHEMA_LIMITS.DISPLAY_NAME_MAX),
        senderUniqueId: senderData.uniqueId,
        senderPhoto: clip(senderData.photoURL || '', SCHEMA_LIMITS.PHOTO_URL_MAX),
        senderOfficial: senderData.isOfficial,
        senderVipTier: senderData.vipTier,
        type: 'gift',
        text: `sent ${gift.name} (${gift.coins} coins) to ${recipient.displayName}`,
        createdAt: now,
      });
    });
  } catch (error) {
    if (error instanceof Error && (error.message === 'INSUFFICIENT_COINS' || error.message === 'SENDER_MISSING')) {
      throw error;
    }
    handleFirestoreError(error, OperationType.WRITE, `rooms/${roomId}/giftEvents`);
  }
}

export async function purchaseCoinPackage(
  userId: string,
  pkg: CoinPackage,
): Promise<void> {
  const txId = generateDocId('txp');
  const totalCoins = pkg.coins + pkg.bonusCoins;
  try {
    await runTransaction(db, async (tx) => {
      const userRef = doc(db, 'usersPublic', userId);
      const snap = await tx.get(userRef);
      if (!snap.exists()) throw new Error('USER_MISSING');
      const curCoins = Number(snap.data().coins || 0);
      const nextCoins = curCoins + totalCoins;
      const now = serverTimestamp();

      tx.update(userRef, { coins: nextCoins, updatedAt: now });
      tx.set(doc(db, 'coinTransactions', txId), {
        id: txId,
        userId,
        type: 'purchase',
        amount: totalCoins,
        balanceAfter: nextCoins,
        description: `${pkg.title} (${pkg.coins} + ${pkg.bonusCoins} bonus)`,
        counterpartyName: 'Achat Store',
        relatedId: pkg.id,
        createdAt: now,
      });
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, `usersPublic/${userId}`);
  }
}

export async function upgradeVipTier(
  userId: string,
  tier: Exclude<VipTier, 0>,
): Promise<void> {
  const cfg = VIP_TIERS.find((v) => v.tier === tier);
  if (!cfg) return;
  const txId = generateDocId('txv');
  const expires = Timestamp.fromDate(new Date(Date.now() + cfg.days * 24 * 60 * 60 * 1000));
  try {
    await runTransaction(db, async (tx) => {
      const userRef = doc(db, 'usersPublic', userId);
      const snap = await tx.get(userRef);
      if (!snap.exists()) throw new Error('USER_MISSING');
      const curCoins = Number(snap.data().coins || 0);
      if (curCoins < cfg.cost) throw new Error('INSUFFICIENT_COINS');
      const nextCoins = curCoins - cfg.cost;
      const now = serverTimestamp();

      tx.update(userRef, { coins: nextCoins, vipTier: tier, vipExpiresAt: expires, updatedAt: now });
      tx.set(doc(db, 'coinTransactions', txId), {
        id: txId,
        userId,
        type: 'vip_upgrade',
        amount: -cfg.cost,
        balanceAfter: nextCoins,
        description: `Activated ${cfg.name} (${cfg.days} days)`,
        counterpartyName: 'Achat VIP',
        relatedId: `vip_${tier}`,
        createdAt: now,
      });
    });
  } catch (error) {
    if (error instanceof Error && error.message === 'INSUFFICIENT_COINS') throw error;
    handleFirestoreError(error, OperationType.WRITE, `usersPublic/${userId}`);
  }
}

export async function submitOfficialApplication(
  user: UserPublic,
  input: { category: string; languages: string; bio: string },
): Promise<void> {
  const appId = generateDocId('oapp');
  try {
    await setDoc(doc(db, 'officialApplications', appId), {
      id: appId,
      userId: user.uid,
      uniqueId: user.uniqueId,
      applicantName: clip(user.displayName, 60),
      photoURL: clip(user.photoURL || '', SCHEMA_LIMITS.PHOTO_URL_MAX),
      category: clip(input.category, 40),
      languages: clip(input.languages, 60),
      bio: clip(input.bio, SCHEMA_LIMITS.APP_BIO_MAX),
      status: 'pending',
      reviewNote: '',
      reviewedBy: '',
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, `officialApplications/${appId}`);
  }
}

export async function reviewOfficialApplication(
  app: OfficialApplication,
  decision: 'approved' | 'rejected',
  reviewNote: string,
  adminUid: string,
): Promise<void> {
  try {
    const batch = writeBatch(db);
    const now = serverTimestamp();
    batch.update(doc(db, 'officialApplications', app.id), {
      status: decision,
      reviewNote: clip(reviewNote, SCHEMA_LIMITS.REVIEW_NOTE_MAX),
      reviewedBy: adminUid,
      updatedAt: now,
    });
    batch.update(doc(db, 'usersPublic', app.userId), {
      isOfficial: decision === 'approved',
      officialCategory: decision === 'approved' ? clip(app.category, 40) : '',
      updatedAt: now,
    });
    await batch.commit();
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, `officialApplications/${app.id}`);
  }
}

export async function submitReport(
  user: UserPublic,
  input: { category: ReportCategory; subject: string; message: string },
): Promise<void> {
  const reportId = generateDocId('rep');
  try {
    await setDoc(doc(db, 'reports', reportId), {
      id: reportId,
      userId: user.uid,
      userName: clip(user.displayName, SCHEMA_LIMITS.DISPLAY_NAME_MAX),
      uniqueId: user.uniqueId,
      category: input.category,
      subject: clip(input.subject, SCHEMA_LIMITS.REPORT_SUBJECT_MAX),
      message: clip(input.message, SCHEMA_LIMITS.REPORT_MESSAGE_MAX),
      status: 'open',
      adminReply: '',
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, `reports/${reportId}`);
  }
}

export async function updateReportAdmin(
  report: SupportReport,
  status: 'open' | 'in_review' | 'resolved',
  adminReply: string,
): Promise<void> {
  try {
    await updateDoc(doc(db, 'reports', report.id), {
      status,
      adminReply: clip(adminReply, SCHEMA_LIMITS.ADMIN_REPLY_MAX),
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, `reports/${report.id}`);
  }
}

export async function adminAdjustCoins(
  targetUid: string,
  delta: number,
  reason: string,
): Promise<void> {
  const txId = generateDocId('txa');
  try {
    await runTransaction(db, async (tx) => {
      const ref = doc(db, 'usersPublic', targetUid);
      const snap = await tx.get(ref);
      if (!snap.exists()) return;
      const cur = Number(snap.data().coins || 0);
      const next = Math.max(0, cur + delta);
      const now = serverTimestamp();

      tx.update(ref, { coins: next, updatedAt: now });
      tx.set(doc(db, 'coinTransactions', txId), {
        id: txId,
        userId: targetUid,
        type: 'admin_adjust',
        amount: next - cur,
        balanceAfter: next,
        description: clip(reason || 'Admin wallet adjustment', 200),
        counterpartyName: 'Achat Admin',
        relatedId: 'admin',
        createdAt: now,
      });
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, `usersPublic/${targetUid}`);
  }
}

export async function adminSetVip(targetUid: string, tier: VipTier): Promise<void> {
  try {
    await updateDoc(doc(db, 'usersPublic', targetUid), {
      vipTier: tier,
      vipExpiresAt:
        tier > 0
          ? Timestamp.fromDate(new Date(Date.now() + 30 * 24 * 60 * 60 * 1000))
          : null,
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, `usersPublic/${targetUid}`);
  }
}

export async function adminToggleOfficial(
  targetUid: string,
  isOfficial: boolean,
  officialCategory = 'Official Host',
): Promise<void> {
  try {
    await updateDoc(doc(db, 'usersPublic', targetUid), {
      isOfficial,
      officialCategory: isOfficial ? clip(officialCategory, 40) : '',
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, `usersPublic/${targetUid}`);
  }
}

export async function adminSaveGift(input: {
  id?: string;
  name: string;
  nameHi: string;
  icon: string;
  color: string;
  coins: number;
  active: boolean;
  sortOrder: number;
}): Promise<void> {
  const id = input.id || generateDocId('gift');
  const ref = doc(db, 'gifts', id);
  try {
    const now = serverTimestamp();
    if (input.id) {
      await updateDoc(ref, {
        name: clip(input.name, 48),
        nameHi: clip(input.nameHi, 48),
        icon: clip(input.icon, 40),
        color: clip(input.color, 20),
        coins: Math.max(1, Math.round(input.coins)),
        active: input.active,
        sortOrder: input.sortOrder,
        updatedAt: now,
      });
    } else {
      await setDoc(ref, {
        id,
        name: clip(input.name, 48),
        nameHi: clip(input.nameHi, 48),
        icon: clip(input.icon, 40),
        color: clip(input.color, 20),
        coins: Math.max(1, Math.round(input.coins)),
        active: input.active,
        sortOrder: input.sortOrder,
        createdAt: now,
        updatedAt: now,
      });
    }
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, `gifts/${id}`);
  }
}

export async function adminDeleteGift(giftId: string): Promise<void> {
  try {
    await deleteDoc(doc(db, 'gifts', giftId));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, `gifts/${giftId}`);
  }
}

export async function adminSaveCoinPackage(input: {
  id?: string;
  title: string;
  titleHi: string;
  coins: number;
  bonusCoins: number;
  priceLabel: string;
  popular: boolean;
  active: boolean;
  sortOrder: number;
}): Promise<void> {
  const id = input.id || generateDocId('pack');
  const ref = doc(db, 'coinPackages', id);
  try {
    const now = serverTimestamp();
    if (input.id) {
      await updateDoc(ref, {
        title: clip(input.title, 48),
        titleHi: clip(input.titleHi, 48),
        coins: Math.max(1, Math.round(input.coins)),
        bonusCoins: Math.max(0, Math.round(input.bonusCoins)),
        priceLabel: clip(input.priceLabel, 24),
        popular: input.popular,
        active: input.active,
        sortOrder: input.sortOrder,
        updatedAt: now,
      });
    } else {
      await setDoc(ref, {
        id,
        title: clip(input.title, 48),
        titleHi: clip(input.titleHi, 48),
        coins: Math.max(1, Math.round(input.coins)),
        bonusCoins: Math.max(0, Math.round(input.bonusCoins)),
        priceLabel: clip(input.priceLabel, 24),
        popular: input.popular,
        active: input.active,
        sortOrder: input.sortOrder,
        createdAt: now,
        updatedAt: now,
      });
    }
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, `coinPackages/${id}`);
  }
}

export async function adminDeleteCoinPackage(pkgId: string): Promise<void> {
  try {
    await deleteDoc(doc(db, 'coinPackages', pkgId));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, `coinPackages/${pkgId}`);
  }
}

export async function adminUpdateRoomStatus(
  roomId: string,
  status: 'active' | 'archived',
): Promise<void> {
  try {
    await updateDoc(doc(db, 'rooms', roomId), {
      status,
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, `rooms/${roomId}`);
  }
}

export async function adminDeleteRoom(roomId: string): Promise<void> {
  try {
    await deleteDoc(doc(db, 'rooms', roomId));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, `rooms/${roomId}`);
  }
}

export async function adminSeedStarterData(adminUser: UserPublic): Promise<void> {
  try {
    const now = serverTimestamp();
    const batch = writeBatch(db);
    for (const g of STARTER_GIFTS) {
      batch.set(doc(db, 'gifts', g.id), { ...g, active: true, createdAt: now, updatedAt: now }, { merge: true });
    }
    for (const p of STARTER_PACKAGES) {
      batch.set(doc(db, 'coinPackages', p.id), { ...p, active: true, createdAt: now, updatedAt: now }, { merge: true });
    }
    batch.set(doc(db, 'appMeta', 'seedStatus'), { seeded: true, seededBy: adminUser.uid, updatedAt: now }, { merge: true });
    await batch.commit();

    const existingRooms = await getDocs(collection(db, 'rooms'));
    if (existingRooms.empty) {
      await createRoom(adminUser, {
        title: 'Hindi Adda & Truth & Dare',
        category: 'Truth & Dare',
        theme: 'royal',
        isPrivate: false,
        accessCode: '',
        maxSeats: 8,
        announcement: 'Swagat hai! Pull up a mic seat and play Truth & Dare. No kick-out & no mute.',
      });
      await createRoom(adminUser, {
        title: 'Late Night Chai & Shayari',
        category: 'Poetry',
        theme: 'midnight',
        isPrivate: false,
        accessCode: '',
        maxSeats: 6,
        announcement: 'Share your favorite Hindi or Urdu couplets tonight.',
      });
      await createRoom(adminUser, {
        title: 'Bollywood Acoustic Lounge',
        category: 'Music',
        theme: 'orchid',
        isPrivate: false,
        accessCode: '',
        maxSeats: 6,
        announcement: 'Hum a chorus or request a song in live chat!',
      });
    }
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, 'appMeta/seedStatus');
  }
}
