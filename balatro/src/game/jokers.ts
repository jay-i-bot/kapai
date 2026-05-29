import type { JokerDef } from '../types';

// All 6 joker definitions - locked values
export const ALL_JOKERS: JokerDef[] = [
  {
    id: 'clown',
    name: '小丑',
    rarity: 'common',
    price: 3,
    art: '🃏',
    description: '每手 +4 倍率',
    effect: (chips, mult) => ({ chips, mult: mult + 4 }),
  },
  {
    id: 'scholar',
    name: '学者',
    rarity: 'common',
    price: 3,
    art: '📖',
    description: '打出的牌每张A：+4倍率',
    effect: (chips, mult, playedCards) => {
      const aces = playedCards.filter(c => c.rank === 'A').length;
      return { chips, mult: mult + aces * 4 };
    },
  },
  {
    id: 'heart-collector',
    name: '红心收藏家',
    rarity: 'rare',
    price: 5,
    art: '❤️',
    description: '打出含♥时，倍率×4',
    effect: (chips, mult, playedCards) => {
      const hasHeart = playedCards.some(c => c.suit === '♥');
      return { chips, mult: hasHeart ? mult * 4 : mult };
    },
  },
  {
    id: 'club-lover',
    name: '梅花爱好者',
    rarity: 'rare',
    price: 5,
    art: '♣',
    description: '打出含♣时，倍率×4',
    effect: (chips, mult, playedCards) => {
      const hasClub = playedCards.some(c => c.suit === '♣');
      return { chips, mult: hasClub ? mult * 4 : mult };
    },
  },
  {
    id: 'royal-head',
    name: '皇家头牌',
    rarity: 'rare',
    price: 5,
    art: '👑',
    description: '打出J/Q/K时，倍率×10',
    effect: (chips, mult, playedCards) => {
      const hasFace = playedCards.some(c => c.rank === 'J' || c.rank === 'Q' || c.rank === 'K');
      return { chips, mult: hasFace ? mult * 10 : mult };
    },
  },
  {
    id: 'straight-flush-master',
    name: '同花顺大师',
    rarity: 'legendary',
    price: 8,
    art: '🔥',
    description: '打出同花顺时+50倍率',
    effect: (chips, mult, _playedCards, handType) => {
      return { chips, mult: handType === '同花顺' ? mult + 50 : mult };
    },
  },
];

export function getRandomShopJokers(owned: JokerDef[], count = 3): JokerDef[] {
  const available = ALL_JOKERS.filter(j => !owned.find(o => o.id === j.id));
  const shuffled = [...available].sort(() => Math.random() - 0.5);
  return shuffled.slice(0, count);
}
