import type { Timestamp } from 'firebase/firestore';

export type Language = 'en' | 'hi';

export type RoomCategory =
  | 'Truth & Dare'
  | 'Music'
  | 'Chill'
  | 'Hindi Adda'
  | 'Poetry'
  | 'Friendship';

export type RoomTheme =
  | 'royal'
  | 'midnight'
  | 'orchid'
  | 'sunset'
  | 'aurora'
  | 'amethyst';

export type VipTier = 0 | 1 | 2 | 3;

export interface UserPublic {
  uid: string;
  uniqueId: string;
  displayName: string;
  photoURL: string;
  bio: string;
  language: Language;
  isOfficial: boolean;
  officialCategory: string;
  vipTier: VipTier;
  vipExpiresAt?: Timestamp | null;
  coins: number;
  giftsSent: number;
  giftsReceived: number;
  createdAt: Timestamp;
  updatedAt: Timestamp;
}

export interface Room {
  id: string;
  title: string;
  category: RoomCategory;
  theme: RoomTheme;
  ownerId: string;
  ownerName: string;
  ownerUniqueId: string;
  ownerPhoto: string;
  ownerOfficial: boolean;
  ownerVipTier: VipTier;
  adminUids: string[];
  isPrivate: boolean;
  accessCode: string;
  maxSeats: 4 | 6 | 8;
  listenerCount: number;
  announcement: string;
  status: 'active' | 'archived';
  createdAt: Timestamp;
  updatedAt: Timestamp;
}

export interface RoomSeat {
  seatIndex: number;
  occupantUid: string;
  occupantName: string;
  occupantUniqueId: string;
  occupantPhoto: string;
  occupantOfficial: boolean;
  occupantVipTier: VipTier;
  isSpeaking: boolean;
  role: 'owner' | 'admin' | 'guest';
  updatedAt: Timestamp;
}

export interface RoomMessage {
  id: string;
  roomId: string;
  senderId: string;
  senderName: string;
  senderUniqueId: string;
  senderPhoto: string;
  senderOfficial: boolean;
  senderVipTier: VipTier;
  type: 'chat' | 'gift' | 'system' | 'truth_dare';
  text: string;
  createdAt: Timestamp;
}

export interface GiftEvent {
  id: string;
  roomId: string;
  giftId: string;
  giftName: string;
  giftNameHi: string;
  giftIcon: string;
  giftColor: string;
  coins: number;
  senderId: string;
  senderName: string;
  recipientId: string;
  recipientName: string;
  createdAt: Timestamp;
}

export interface GiftItem {
  id: string;
  name: string;
  nameHi: string;
  icon: string;
  color: string;
  coins: number;
  active: boolean;
  sortOrder: number;
  createdAt: Timestamp;
  updatedAt: Timestamp;
}

export interface CoinPackage {
  id: string;
  title: string;
  titleHi: string;
  coins: number;
  bonusCoins: number;
  priceLabel: string;
  popular: boolean;
  active: boolean;
  sortOrder: number;
  createdAt: Timestamp;
  updatedAt: Timestamp;
}

export type CoinTxType =
  | 'purchase'
  | 'gift_sent'
  | 'gift_received'
  | 'vip_upgrade'
  | 'admin_adjust';

export interface CoinTransaction {
  id: string;
  userId: string;
  type: CoinTxType;
  amount: number;
  balanceAfter: number;
  description: string;
  counterpartyName: string;
  relatedId: string;
  createdAt: Timestamp;
}

export interface OfficialApplication {
  id: string;
  userId: string;
  uniqueId: string;
  applicantName: string;
  photoURL: string;
  category: string;
  languages: string;
  bio: string;
  status: 'pending' | 'approved' | 'rejected';
  reviewNote: string;
  reviewedBy: string;
  createdAt: Timestamp;
  updatedAt: Timestamp;
}

export type ReportCategory =
  | 'Technical'
  | 'Coins & VIP'
  | 'Official Badge'
  | 'Room Feedback'
  | 'Other';

export interface SupportReport {
  id: string;
  userId: string;
  userName: string;
  uniqueId: string;
  category: ReportCategory;
  subject: string;
  message: string;
  status: 'open' | 'in_review' | 'resolved';
  adminReply: string;
  createdAt: Timestamp;
  updatedAt: Timestamp;
}

export type AppTab = 'rooms' | 'wallet' | 'official' | 'profile' | 'admin';
