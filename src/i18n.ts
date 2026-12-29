import type { Language, RoomCategory } from './types';

export interface Copy {
  appName: string;
  version: string;
  tagline: string;
  openCommunityNote: string;
  navRooms: string;
  navWallet: string;
  navOfficial: string;
  navProfile: string;
  navAdmin: string;
  signInTitle: string;
  signInSubtitle: string;
  googleLogin: string;
  mobileOtpTab: string;
  googleTab: string;
  phoneLabel: string;
  phonePlaceholder: string;
  sendOtp: string;
  otpLabel: string;
  otpPlaceholder: string;
  verifyOtp: string;
  phoneHint: string;
  signOut: string;
  loading: string;
  createRoom: string;
  allRooms: string;
  publicRoom: string;
  privateRoom: string;
  searchRooms: string;
  noRoomsTitle: string;
  noRoomsDesc: string;
  joinRoom: string;
  enterPasscode: string;
  wrongPasscode: string;
  roomTitleLabel: string;
  categoryLabel: string;
  privacyLabel: string;
  accessCodeLabel: string;
  micSeatsLabel: string;
  backgroundTheme: string;
  announcementLabel: string;
  cancel: string;
  save: string;
  create: string;
  close: string;
  leaveRoom: string;
  takeSeat: string;
  leaveSeat: string;
  enableLiveVoice: string;
  liveVoiceActive: string;
  seatEmpty: string;
  roleOwner: string;
  roleAdmin: string;
  makeRoomAdmin: string;
  removeRoomAdmin: string;
  customizeBg: string;
  sendGift: string;
  selectRecipient: string;
  insufficientCoins: string;
  giftSentSuccess: string;
  truthOrDare: string;
  typeMessage: string;
  send: string;
  listeners: string;
  noKickPolicy: string;
  coinBalance: string;
  buyCoins: string;
  buyNow: string;
  bonus: string;
  vipTitle: string;
  vipSubtitle: string;
  activeVip: string;
  upgradeVip: string;
  currentPlan: string;
  txHistory: string;
  noTransactions: string;
  topUpNote: string;
  officialTitle: string;
  officialSubtitle: string;
  freeBadgeNote: string;
  applyFree: string;
  applicationStatus: string;
  pending: string;
  approved: string;
  rejected: string;
  talentCategory: string;
  languagesSpoken: string;
  pitchBio: string;
  alreadyOfficialTitle: string;
  alreadyOfficialDesc: string;
  submitApplication: string;
  copied: string;
  displayName: string;
  bioLabel: string;
  languageLabel: string;
  giftsSent: string;
  giftsReceived: string;
  supportTitle: string;
  supportSubtitle: string;
  subjectLabel: string;
  messageLabel: string;
  submitTicket: string;
  myTickets: string;
  noTickets: string;
  adminTitle: string;
  adminSubtitle: string;
  seedStarterData: string;
  seeding: string;
  seedSuccess: string;
  tabOverview: string;
  tabUsers: string;
  tabOfficialApps: string;
  tabCoins: string;
  tabVip: string;
  tabGifts: string;
  tabRooms: string;
  tabReports: string;
  totalUsers: string;
  activeRoomsCount: string;
  pendingAppsCount: string;
  openReportsCount: string;
  grantCoins: string;
  approve: string;
  reject: string;
  reviewNote: string;
  adminReplyLabel: string;
  markResolved: string;
  addGift: string;
  addPackage: string;
  deleteLabel: string;
  archiveLabel: string;
  restoreLabel: string;
  categories: Record<RoomCategory, string>;
}

const en: Copy = {
  appName: 'Achat Lite',
  version: 'v1.02.01',
  tagline: 'Voice rooms, Truth & Dare, and live social chat in Hindi & English.',
  openCommunityNote: 'Open-room policy: Zero kick-out and zero mute controls anywhere.',
  navRooms: 'Rooms',
  navWallet: 'Wallet',
  navOfficial: 'Official',
  navProfile: 'Profile',
  navAdmin: 'Admin',
  signInTitle: 'Welcome to Achat Lite',
  signInSubtitle: 'Join vibrant voice rooms, make friends, play Truth & Dare, and share gifts.',
  googleLogin: 'Continue with Google',
  mobileOtpTab: 'Mobile + OTP',
  googleTab: 'Google Login',
  phoneLabel: 'Mobile Number',
  phonePlaceholder: '+91 98765 43210',
  sendOtp: 'Send OTP',
  otpLabel: '6-Digit OTP',
  otpPlaceholder: 'Enter OTP code',
  verifyOtp: 'Verify & Sign In',
  phoneHint: 'Uses Firebase Phone Authentication. Enable Phone Sign-In under Firebase Console → Authentication.',
  signOut: 'Sign Out',
  loading: 'Loading Achat Lite...',
  createRoom: 'Create Room',
  allRooms: 'All',
  publicRoom: 'Public',
  privateRoom: 'Private',
  searchRooms: 'Search rooms or hosts...',
  noRoomsTitle: 'No live rooms yet',
  noRoomsDesc: 'Create the first voice room or ask an admin to seed starter rooms.',
  joinRoom: 'Join Room',
  enterPasscode: 'Enter 4-digit room passcode',
  wrongPasscode: 'Incorrect passcode. Please try again.',
  roomTitleLabel: 'Room Name',
  categoryLabel: 'Category',
  privacyLabel: 'Room Privacy',
  accessCodeLabel: '4-Digit Passcode',
  micSeatsLabel: 'Microphone Seats',
  backgroundTheme: 'Background Theme',
  announcementLabel: 'Welcome Announcement',
  cancel: 'Cancel',
  save: 'Save Changes',
  create: 'Create Room',
  close: 'Close',
  leaveRoom: 'Leave Room',
  takeSeat: 'Take Seat',
  leaveSeat: 'Leave Seat',
  enableLiveVoice: 'Start Live Voice',
  liveVoiceActive: 'Live Voice On',
  seatEmpty: 'Open Mic',
  roleOwner: 'Owner',
  roleAdmin: 'Admin',
  makeRoomAdmin: 'Make Room Admin',
  removeRoomAdmin: 'Remove Admin Role',
  customizeBg: 'Theme',
  sendGift: 'Send Gift',
  selectRecipient: 'Send to',
  insufficientCoins: 'Not enough coins. Top up in Wallet.',
  giftSentSuccess: 'Gift sent live!',
  truthOrDare: 'Truth & Dare',
  typeMessage: 'Say something friendly...',
  send: 'Send',
  listeners: 'in room',
  noKickPolicy: 'Open Space · No kick-out & no mute',
  coinBalance: 'Coin Balance',
  buyCoins: 'Buy Coins',
  buyNow: 'Add Coins',
  bonus: 'Bonus',
  vipTitle: 'VIP Membership',
  vipSubtitle: 'Stand out with glowing seat frames, crown badges, and royal presence.',
  activeVip: 'Active',
  upgradeVip: 'Activate VIP',
  currentPlan: 'Current Tier',
  txHistory: 'Coin Transaction History',
  noTransactions: 'No coin activity yet.',
  topUpNote: 'Instant in-app wallet top-up (demo credit flow — no card charged).',
  officialTitle: 'Official Badge System',
  officialSubtitle: 'Apply completely free for the verified Achat Lite Official Host badge.',
  freeBadgeNote: '100% Free Application · Admin Reviewed',
  applyFree: 'Apply for Free',
  applicationStatus: 'Application Status',
  pending: 'Pending Review',
  approved: 'Approved',
  rejected: 'Needs Changes',
  talentCategory: 'Host Category',
  languagesSpoken: 'Languages Spoken',
  pitchBio: 'Tell us about your rooms & community style',
  alreadyOfficialTitle: 'You are an Official Member',
  alreadyOfficialDesc: 'Your verified purple-and-gold Official badge shines across every voice room and chat.',
  submitApplication: 'Submit Free Application',
  copied: 'Copied',
  displayName: 'Username',
  bioLabel: 'About You',
  languageLabel: 'App Language',
  giftsSent: 'Gifts Sent',
  giftsReceived: 'Gifts Received',
  supportTitle: 'Reports & Support',
  supportSubtitle: 'Share feedback, coin help, or room suggestions with the Achat Lite admin team.',
  subjectLabel: 'Subject',
  messageLabel: 'Message',
  submitTicket: 'Submit Report',
  myTickets: 'My Submitted Tickets',
  noTickets: 'No support tickets yet.',
  adminTitle: 'Admin Panel',
  adminSubtitle: 'Manage users, official approvals, coins, VIP, gifts, rooms, and support. No kick or mute controls exist.',
  seedStarterData: 'Seed Starter Data',
  seeding: 'Seeding...',
  seedSuccess: 'Starter rooms, gifts, and coin packs added!',
  tabOverview: 'Overview',
  tabUsers: 'Users',
  tabOfficialApps: 'Official',
  tabCoins: 'Coins',
  tabVip: 'VIP',
  tabGifts: 'Gifts',
  tabRooms: 'Rooms',
  tabReports: 'Reports',
  totalUsers: 'Users',
  activeRoomsCount: 'Active Rooms',
  pendingAppsCount: 'Pending Official',
  openReportsCount: 'Open Reports',
  grantCoins: 'Adjust Coins',
  approve: 'Approve',
  reject: 'Reject',
  reviewNote: 'Admin Review Note',
  adminReplyLabel: 'Reply to user',
  markResolved: 'Mark Resolved',
  addGift: 'Add Gift',
  addPackage: 'Add Coin Pack',
  deleteLabel: 'Delete',
  archiveLabel: 'Archive',
  restoreLabel: 'Restore',
  categories: {
    'Truth & Dare': 'Truth & Dare',
    Music: 'Music',
    Chill: 'Chill',
    'Hindi Adda': 'Hindi Adda',
    Poetry: 'Poetry',
    Friendship: 'Friendship',
  },
};

const hi: Copy = {
  appName: 'Achat Lite',
  version: 'v1.02.01',
  tagline: 'हिंदी और इंग्लिश में वॉइस रूम, ट्रुथ एंड डेयर और लाइव चैट।',
  openCommunityNote: 'ओपन-रूम नीति: पूरे ऐप में कोई किक-आउट और कोई म्यूट विकल्प नहीं है।',
  navRooms: 'रूम',
  navWallet: 'वॉलेट',
  navOfficial: 'ऑफिशियल',
  navProfile: 'प्रोफाइल',
  navAdmin: 'एडमिन',
  signInTitle: 'Achat Lite में आपका स्वागत है',
  signInSubtitle: 'लाइव वॉइस रूम में जुड़ें, नए दोस्त बनाएं, ट्रुथ एंड डेयर खेलें और गिफ्ट भेजें।',
  googleLogin: 'Google से लॉगिन करें',
  mobileOtpTab: 'मोबाइल + OTP',
  googleTab: 'Google लॉगिन',
  phoneLabel: 'मोबाइल नंबर',
  phonePlaceholder: '+91 98765 43210',
  sendOtp: 'OTP भेजें',
  otpLabel: '6-अंकों का OTP',
  otpPlaceholder: 'OTP कोड दर्ज करें',
  verifyOtp: 'सत्यापित करें और जुड़ें',
  phoneHint: 'Firebase Phone Auth द्वारा संचालित। कृपया Firebase Console में Phone Sign-In चालू रखें।',
  signOut: 'लॉग आउट',
  loading: 'Achat Lite लोड हो रहा है...',
  createRoom: 'रूम बनाएं',
  allRooms: 'सभी',
  publicRoom: 'पब्लिक',
  privateRoom: 'प्राइवेट',
  searchRooms: 'रूम या होस्ट खोजें...',
  noRoomsTitle: 'अभी कोई लाइव रूम नहीं है',
  noRoomsDesc: 'पहला वॉइस रूम बनाएं या एडमिन से स्टार्टर रूम जोड़ने को कहें।',
  joinRoom: 'रूम में जुड़ें',
  enterPasscode: '4-अंकों का रूम पासकोड दर्ज करें',
  wrongPasscode: 'गलत पासकोड। कृपया पुनः प्रयास करें।',
  roomTitleLabel: 'रूम का नाम',
  categoryLabel: 'श्रेणी',
  privacyLabel: 'रूम गोपनीयता',
  accessCodeLabel: '4-अंकों का पासकोड',
  micSeatsLabel: 'माइक सीटें',
  backgroundTheme: 'बैकग्राउंड थीम',
  announcementLabel: 'स्वागत संदेश',
  cancel: 'रद्द करें',
  save: 'सेव करें',
  create: 'रूम बनाएं',
  close: 'बंद करें',
  leaveRoom: 'रूम छोड़ें',
  takeSeat: 'सीट लें',
  leaveSeat: 'सीट छोड़ें',
  enableLiveVoice: 'लाइव वॉइस शुरू करें',
  liveVoiceActive: 'लाइव वॉइस चालू',
  seatEmpty: 'खाली माइक',
  roleOwner: 'ओनर',
  roleAdmin: 'एडमिन',
  makeRoomAdmin: 'रूम एडमिन बनाएं',
  removeRoomAdmin: 'एडमिन हटाएं',
  customizeBg: 'थीम',
  sendGift: 'गिफ्ट भेजें',
  selectRecipient: 'किसे भेजें',
  insufficientCoins: 'पर्याप्त कॉइन नहीं हैं। वॉलेट में कॉइन जोड़ें।',
  giftSentSuccess: 'गिफ्ट लाइव भेजा गया!',
  truthOrDare: 'ट्रुथ एंड डेयर',
  typeMessage: 'कुछ अच्छा लिखें...',
  send: 'भेजें',
  listeners: 'सदस्य',
  noKickPolicy: 'ओपन स्पेस · कोई किक-आउट और म्यूट नहीं',
  coinBalance: 'कॉइन बैलेंस',
  buyCoins: 'कॉइन खरीदें',
  buyNow: 'कॉइन जोड़ें',
  bonus: 'बोनस',
  vipTitle: 'VIP सदस्यता',
  vipSubtitle: 'चमकदार सीट फ्रेम, विशेष बैज और रॉयल पहचान पाएं।',
  activeVip: 'सक्रिय',
  upgradeVip: 'VIP चालू करें',
  currentPlan: 'वर्तमान स्तर',
  txHistory: 'कॉइन लेन-देन इतिहास',
  noTransactions: 'अभी कोई लेन-देन नहीं हुआ है।',
  topUpNote: 'त्वरित इन-ऐप वॉलेट टॉप-अप (डेमो क्रेडिट — कोई शुल्क नहीं)।',
  officialTitle: 'ऑफिशियल बैज सिस्टम',
  officialSubtitle: 'बिल्कुल मुफ्त में वेरिफाइड Achat Lite ऑफिशियल बैज के लिए आवेदन करें।',
  freeBadgeNote: '100% मुफ्त आवेदन · एडमिन समीक्षा',
  applyFree: 'मुफ्त आवेदन करें',
  applicationStatus: 'आवेदन स्थिति',
  pending: 'समीक्षा में',
  approved: 'स्वीकृत',
  rejected: 'सुधार आवश्यक',
  talentCategory: 'होस्ट श्रेणी',
  languagesSpoken: 'भाषाएं',
  pitchBio: 'अपने रूम और शैली के बारे में बताएं',
  alreadyOfficialTitle: 'आप एक ऑफिशियल सदस्य हैं',
  alreadyOfficialDesc: 'आपका वेरिफाइड पर्पल-गोल्ड बैज हर वॉइस रूम और चैट में दिखता है।',
  submitApplication: 'मुफ्त आवेदन भेजें',
  copied: 'कॉपी हुआ',
  displayName: 'यूज़रनेम',
  bioLabel: 'आपके बारे में',
  languageLabel: 'ऐप की भाषा',
  giftsSent: 'भेजे गए गिफ्ट',
  giftsReceived: 'प्राप्त गिफ्ट',
  supportTitle: 'रिपोर्ट और सपोर्ट',
  supportSubtitle: 'Achat Lite एडमिन टीम को सुझाव या सहायता अनुरोध भेजें।',
  subjectLabel: 'विषय',
  messageLabel: 'संदेश',
  submitTicket: 'रिपोर्ट भेजें',
  myTickets: 'मेरे भेजे गए टिकट',
  noTickets: 'अभी कोई टिकट नहीं है।',
  adminTitle: 'एडमिन पैनल',
  adminSubtitle: 'यूज़र्स, ऑफिशियल मंज़ूरी, कॉइन, VIP, गिफ्ट, रूम और सपोर्ट प्रबंधित करें। कोई किक या म्यूट विकल्प नहीं है।',
  seedStarterData: 'स्टार्टर डेटा जोड़ें',
  seeding: 'जोड़ा जा रहा है...',
  seedSuccess: 'स्टार्टर रूम, गिफ्ट और कॉइन पैक जोड़े गए!',
  tabOverview: 'सारांश',
  tabUsers: 'यूज़र्स',
  tabOfficialApps: 'ऑफिशियल',
  tabCoins: 'कॉइन',
  tabVip: 'VIP',
  tabGifts: 'गिफ्ट',
  tabRooms: 'रूम',
  tabReports: 'रिपोर्ट',
  totalUsers: 'कुल यूज़र',
  activeRoomsCount: 'सक्रिय रूम',
  pendingAppsCount: 'लंबित आवेदन',
  openReportsCount: 'खुली रिपोर्ट',
  grantCoins: 'कॉइन अपडेट',
  approve: 'स्वीकृत करें',
  reject: 'अस्वीकार करें',
  reviewNote: 'समीक्षा टिप्पणी',
  adminReplyLabel: 'यूज़र को उत्तर',
  markResolved: 'हल चिह्नित करें',
  addGift: 'गिफ्ट जोड़ें',
  addPackage: 'कॉइन पैक जोड़ें',
  deleteLabel: 'हटाएं',
  archiveLabel: 'आर्काइव',
  restoreLabel: 'पुनर्स्थापित',
  categories: {
    'Truth & Dare': 'ट्रुथ एंड डेयर',
    Music: 'म्यूज़िक',
    Chill: 'चिल गपशप',
    'Hindi Adda': 'हिंदी अड्डा',
    Poetry: 'शायरी',
    Friendship: 'दोस्ती',
  },
};

export function getCopy(lang: Language): Copy {
  return lang === 'hi' ? hi : en;
}
