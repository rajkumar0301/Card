
import { CardTemplate } from '../types';

export const TEMPLATES_DB: CardTemplate[] = [
  // BIRTHDAY
  ...Array.from({ length: 15 }).map((_, i) => ({
    id: `bd_${i}`,
    name: `Birthday Celebration ${i + 1}`,
    category: 'Birthday' as const,
    thumbnail: `https://picsum.photos/seed/bd${i}/300/450`,
    backgroundUrl: `https://picsum.photos/seed/bd${i}/600/900`,
    isPremium: i % 3 === 0,
    defaultText: "Happy Birthday!"
  })),
  // WEDDING
  ...Array.from({ length: 10 }).map((_, i) => ({
    id: `wd_${i}`,
    name: `Wedding Invite ${i + 1}`,
    category: 'Wedding' as const,
    thumbnail: `https://picsum.photos/seed/wd${i}/300/450`,
    backgroundUrl: `https://picsum.photos/seed/wd${i}/600/900`,
    isPremium: i % 2 === 0,
    defaultText: "Save the Date"
  })),
  // BUSINESS
  ...Array.from({ length: 8 }).map((_, i) => ({
    id: `bs_${i}`,
    name: `Corporate Identity ${i + 1}`,
    category: 'Business' as const,
    thumbnail: `https://picsum.photos/seed/bs${i}/300/450`,
    backgroundUrl: `https://picsum.photos/seed/bs${i}/600/900`,
    isPremium: true
  })),
  // FESTIVAL
  ...Array.from({ length: 12 }).map((_, i) => ({
    id: `fs_${i}`,
    name: `Festive Joy ${i + 1}`,
    category: 'Festival' as const,
    thumbnail: `https://picsum.photos/seed/fs${i}/300/450`,
    backgroundUrl: `https://picsum.photos/seed/fs${i}/600/900`,
    isPremium: i > 5
  })),
  // SALE
  ...Array.from({ length: 6 }).map((_, i) => ({
    id: `sl_${i}`,
    name: `Flash Sale ${i + 1}`,
    category: 'Sale' as const,
    thumbnail: `https://picsum.photos/seed/sl${i}/300/450`,
    backgroundUrl: `https://picsum.photos/seed/sl${i}/600/900`,
    isPremium: false,
    defaultText: "50% OFF"
  })),
  // MINIMALIST
  ...Array.from({ length: 10 }).map((_, i) => ({
    id: `mn_${i}`,
    name: `Minimalist ${i + 1}`,
    category: 'Minimalist' as const,
    thumbnail: `https://picsum.photos/seed/mn${i}/300/450`,
    backgroundUrl: `https://picsum.photos/seed/mn${i}/600/900`,
    isPremium: false
  }))
];
