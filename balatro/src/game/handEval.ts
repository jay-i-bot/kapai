import type { Card, HandResult, HandType, Rank } from '../types';
import { rankIndex } from './cards';

// Identify poker hand type and return base chips + mult
export function evaluateHand(cards: Card[]): HandResult {
  if (cards.length === 0) {
    return { type: '高牌', baseChips: 5, baseMult: 1 };
  }

  const counts = getRankCounts(cards);
  const countValues = Object.values(counts).sort((a, b) => b - a);
  const isFlush = checkFlush(cards);
  const isStraight = checkStraight(cards);

  if (cards.length === 5 && isFlush && isStraight) {
    return { type: '同花顺', baseChips: 100, baseMult: 8 };
  }
  if (countValues[0] === 4) {
    return { type: '四条', baseChips: 60, baseMult: 7 };
  }
  if (countValues[0] === 3 && countValues[1] === 2) {
    return { type: '葫芦', baseChips: 40, baseMult: 4 };
  }
  if (cards.length === 5 && isFlush) {
    return { type: '同花', baseChips: 35, baseMult: 4 };
  }
  if (cards.length === 5 && isStraight) {
    return { type: '顺子', baseChips: 30, baseMult: 4 };
  }
  if (countValues[0] === 3) {
    return { type: '三条', baseChips: 30, baseMult: 3 };
  }
  if (countValues[0] === 2 && countValues[1] === 2) {
    return { type: '两对', baseChips: 20, baseMult: 2 };
  }
  if (countValues[0] === 2) {
    return { type: '对子', baseChips: 10, baseMult: 2 };
  }
  return { type: '高牌', baseChips: 5, baseMult: 1 };
}

function getRankCounts(cards: Card[]): Record<Rank, number> {
  const counts: Partial<Record<Rank, number>> = {};
  for (const card of cards) {
    counts[card.rank] = (counts[card.rank] || 0) + 1;
  }
  return counts as Record<Rank, number>;
}

function checkFlush(cards: Card[]): boolean {
  if (cards.length < 5) return false;
  return cards.every(c => c.suit === cards[0].suit);
}

function checkStraight(cards: Card[]): boolean {
  if (cards.length < 5) return false;
  const indices = cards.map(c => rankIndex(c.rank)).sort((a, b) => a - b);
  // Check normal straight
  let isNormal = true;
  for (let i = 1; i < indices.length; i++) {
    if (indices[i] !== indices[i - 1] + 1) {
      isNormal = false;
      break;
    }
  }
  if (isNormal) return true;
  // Check A-2-3-4-5 (wheel): A is index 0, 2=1, 3=2, 4=3, 5=4
  const ranks = cards.map(c => c.rank);
  if (ranks.includes('A')) {
    const nonAce = indices.filter(i => i !== 0).sort((a, b) => a - b);
    // A-2-3-4-5: nonAce should be [1,2,3,4]
    if (nonAce.length === 4 && nonAce[0] === 1 && nonAce[3] === 4) {
      return true;
    }
    // A-10-J-Q-K: nonAce should be [9,10,11,12]
    if (nonAce.length === 4 && nonAce[0] === 9 && nonAce[3] === 12) {
      return true;
    }
  }
  return false;
}

export function getHandTypeName(type: HandType): string {
  return type;
}
