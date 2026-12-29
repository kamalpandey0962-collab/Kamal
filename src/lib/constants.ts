import type { RoomCategory, RoomTheme, VipTier } from '../types';

export const APP_LOGO_PATH =
  '/assets/aistudio/Screenshot_2026-12-29-19-02-15-39_26cd66cc.jpg';

export const ROOM_CATEGORIES: RoomCategory[] = [
  'Truth & Dare',
  'Hindi Adda',
  'Music',
  'Chill',
  'Poetry',
  'Friendship',
];

export const ROOM_THEMES: Record<
  RoomTheme,
  {
    name: string;
    nameHi: string;
    canvasClass: string;
    cardClass: string;
    swatchClass: string;
  }
> = {
  royal: {
    name: 'Royal Velvet',
    nameHi: 'रॉयल वेलवेट',
    canvasClass: 'bg-gradient-to-br from-[#2E1065] via-[#4C1D95] to-[#6D28D9]',
    cardClass: 'bg-gradient-to-br from-[#4C1D95] to-[#7C3AED]',
    swatchClass: 'from-[#2E1065] to-[#7C3AED]',
  },
  midnight: {
    name: 'Midnight Indigo',
    nameHi: 'मिडनाइट इंडिगो',
    canvasClass: 'bg-gradient-to-br from-[#17153B] via-[#2E236C] to-[#433D8B]',
    cardClass: 'bg-gradient-to-br from-[#17153B] to-[#433D8B]',
    swatchClass: 'from-[#17153B] to-[#433D8B]',
  },
  orchid: {
    name: 'Rose Orchid',
    nameHi: 'रोज़ ऑर्किड',
    canvasClass: 'bg-gradient-to-br from-[#4A044E] via-[#86198F] to-[#A21CAF]',
    cardClass: 'bg-gradient-to-br from-[#701A75] to-[#C026D3]',
    swatchClass: 'from-[#4A044E] to-[#C026D3]',
  },
  sunset: {
    name: 'Plum Sunset',
    nameHi: 'प्लम सनसेट',
    canvasClass: 'bg-gradient-to-br from-[#3B0764] via-[#7E22CE] to-[#BE185D]',
    cardClass: 'bg-gradient-to-br from-[#581C87] to-[#BE185D]',
    swatchClass: 'from-[#3B0764] to-[#BE185D]',
  },
  aurora: {
    name: 'Aurora Violet',
    nameHi: 'ऑरोरा वायलेट',
    canvasClass: 'bg-gradient-to-br from-[#1E1B4B] via-[#4C1D95] to-[#0F766E]',
    cardClass: 'bg-gradient-to-br from-[#312E81] to-[#0D9488]',
    swatchClass: 'from-[#1E1B4B] to-[#0F766E]',
  },
  amethyst: {
    name: 'Soft Amethyst',
    nameHi: 'सॉफ्ट एमेथिस्ट',
    canvasClass: 'bg-gradient-to-br from-[#3B0764] via-[#6D28D9] to-[#8B5CF6]',
    cardClass: 'bg-gradient-to-br from-[#5B21B6] to-[#8B5CF6]',
    swatchClass: 'from-[#3B0764] to-[#8B5CF6]',
  },
};

export const VIP_TIERS: Array<{
  tier: Exclude<VipTier, 0>;
  name: string;
  nameHi: string;
  cost: number;
  days: number;
  ringClass: string;
  badgeClass: string;
  perksEn: string[];
  perksHi: string[];
}> = [
  {
    tier: 1,
    name: 'Silver VIP',
    nameHi: 'सिल्वर VIP',
    cost: 500,
    days: 30,
    ringClass: 'ring-2 ring-slate-300 shadow-[0_0_12px_rgba(203,213,225,0.6)]',
    badgeClass: 'text-slate-600',
    perksEn: ['Silver seat frame glow', 'VIP chat tag', '30 days validity'],
    perksHi: ['सिल्वर सीट फ्रेम', 'VIP चैट पहचान', '30 दिन वैधता'],
  },
  {
    tier: 2,
    name: 'Gold VIP',
    nameHi: 'गोल्ड VIP',
    cost: 1500,
    days: 30,
    ringClass: 'ring-2 ring-amber-400 shadow-[0_0_16px_rgba(251,191,36,0.6)]',
    badgeClass: 'text-amber-600',
    perksEn: ['Golden seat halo', 'Featured speaker frame', 'Priority room presence'],
    perksHi: ['गोल्डन सीट हेलो', 'विशेष स्पीकर फ्रेम', 'रूम में विशेष पहचान'],
  },
  {
    tier: 3,
    name: 'Royal VIP',
    nameHi: 'रॉयल VIP',
    cost: 3500,
    days: 30,
    ringClass: 'ring-[3px] ring-fuchsia-400 shadow-[0_0_20px_rgba(192,132,252,0.8)]',
    badgeClass: 'text-purple-700',
    perksEn: ['Royal purple aura ring', 'Crown badge on mic & chat', 'Top supporter spotlight'],
    perksHi: ['रॉयल पर्पल ऑरा रिंग', 'माइक व चैट पर क्राउन बैज', 'शीर्ष सपोर्टर स्पॉटलाइट'],
  },
];

export const TRUTH_DARE_PROMPTS = {
  en: [
    'Truth: What is the funniest voice note you ever sent?',
    'Truth: Which Hindi song makes you smile every single time?',
    'Truth: Who in this room has the best vibe?',
    'Dare: Hum your favorite Bollywood chorus for 10 seconds!',
    'Dare: Give a warm compliment to the host in Hindi!',
    'Dare: Introduce yourself like a midnight radio jockey!',
    'Truth: Mountains or beaches for your dream trip?',
    'Dare: Say three tongue-twisters fast on the mic!',
  ],
  hi: [
    'ट्रुथ: आपने आज तक सबसे मज़ेदार मैसेज किसे भेजा है?',
    'ट्रुथ: आपका ऑल-टाइम फेवरेट बॉलीवुड गाना कौन सा है?',
    'ट्रुथ: इस रूम में सबसे अच्छी वाइब किसकी लगती है?',
    'डेयर: 10 सेकंड के लिए अपना पसंदीदा गाना गुनगुनाइए!',
    'डेयर: रूम होस्ट के लिए 2 प्यारी लाइनें शायरी सुनाइए!',
    'डेयर: रेडियो जॉकी स्टाइल में सबका स्वागत कीजिए!',
    'ट्रुथ: पहाड़ पसंद हैं या समंदर का किनारा?',
    'डेयर: जल्दी-जल्दी बोलिए — "कच्चा पापड़, पक्का पापड़" 5 बार!',
  ],
};

export const GIFT_ICON_OPTIONS = [
  'Heart',
  'Flower2',
  'Coffee',
  'Mic2',
  'Crown',
  'Star',
  'Gem',
  'Castle',
  'Music',
  'Flame',
  'Gift',
  'Award',
] as const;

export const STARTER_GIFTS = [
  { id: 'gift_rose', name: 'Red Rose', nameHi: 'लाल गुलाब', icon: 'Flower2', color: '#F43F5E', coins: 10, sortOrder: 1 },
  { id: 'gift_heart', name: 'Violet Heart', nameHi: 'पर्पल दिल', icon: 'Heart', color: '#8B5CF6', coins: 25, sortOrder: 2 },
  { id: 'gift_chai', name: 'Masala Chai', nameHi: 'मसाला चाय', icon: 'Coffee', color: '#D97706', coins: 50, sortOrder: 3 },
  { id: 'gift_mic', name: 'Golden Mic', nameHi: 'गोल्डन माइक', icon: 'Mic2', color: '#EAB308', coins: 100, sortOrder: 4 },
  { id: 'gift_crown', name: 'Royal Crown', nameHi: 'रॉयल क्राउन', icon: 'Crown', color: '#A855F7', coins: 250, sortOrder: 5 },
  { id: 'gift_star', name: 'Shooting Star', nameHi: 'टूटता तारा', icon: 'Star', color: '#38BDF8', coins: 500, sortOrder: 6 },
  { id: 'gift_diamond', name: 'Diamond Gem', nameHi: 'डायमंड जेम', icon: 'Gem', color: '#06B6D4', coins: 1000, sortOrder: 7 },
  { id: 'gift_castle', name: 'Purple Castle', nameHi: 'पर्पल महल', icon: 'Castle', color: '#7C3AED', coins: 2500, sortOrder: 8 },
];

export const STARTER_PACKAGES = [
  { id: 'pack_starter', title: 'Starter Pouch', titleHi: 'स्टार्टर पैक', coins: 200, bonusCoins: 20, priceLabel: '₹49', popular: false, sortOrder: 1 },
  { id: 'pack_popular', title: 'Party Bundle', titleHi: 'पार्टी बंडल', coins: 600, bonusCoins: 100, priceLabel: '₹129', popular: true, sortOrder: 2 },
  { id: 'pack_vip', title: 'VIP Chest', titleHi: 'VIP चेस्ट', coins: 1500, bonusCoins: 300, priceLabel: '₹299', popular: false, sortOrder: 3 },
  { id: 'pack_royal', title: 'Royal Vault', titleHi: 'रॉयल वॉल्ट', coins: 4000, bonusCoins: 1000, priceLabel: '₹699', popular: false, sortOrder: 4 },
];

export const QUICK_GREETINGS = {
  en: ['Namaste everyone!', 'Nice voice!', 'Who wants Truth or Dare?', 'Sending good vibes!'],
  hi: ['नमस्ते दोस्तों!', 'बहुत प्यारी आवाज़!', 'ट्रुथ या डेयर खेलें?', 'शुभकामनाएं!'],
};

export function makeUniqueId(uid: string): string {
  let hash = 0;
  for (let i = 0; i < uid.length; i++) {
    hash = (hash * 31 + uid.charCodeAt(i)) % 900000;
  }
  return `AL-${100000 + Math.abs(hash)}`;
}

export function generateDocId(prefix: string): string {
  const rand = Math.random().toString(36).slice(2, 10);
  const ts = Date.now().toString(36);
  return `${prefix}_${ts}_${rand}`;
}
