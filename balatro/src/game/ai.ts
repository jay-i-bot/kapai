import type { Card, JokerDef } from '../types';
import { evaluateHand } from './handEval';
import { calculateScore } from './scoring';

// Generate all combinations of size k from array
function combinations<T>(arr: T[], k: number): T[][] {
  if (k === 0) return [[]];
  if (k > arr.length) return [];
  const [first, ...rest] = arr;
  const withFirst = combinations(rest, k - 1).map(combo => [first, ...combo]);
  const withoutFirst = combinations(rest, k);
  return [...withFirst, ...withoutFirst];
}

export interface AIResult {
  selectedIds: string[];
  score: number;
  handType: string;
}

export function findBestPlay(hand: Card[], ownedJokers: JokerDef[]): AIResult {
  // Shortcut: if 5 or fewer cards, play them all
  if (hand.length <= 5) {
    const result = evaluateHand(hand);
    const score = calculateScore(result, hand, ownedJokers);
    return {
      selectedIds: hand.map(c => c.id),
      score: score.total,
      handType: result.type,
    };
  }

  let bestScore = -1;
  let bestIds: string[] = [];
  let bestType = '高牌';

  // Try all subsets of size 1-5
  for (let size = 1; size <= 5; size++) {
    const combos = combinations(hand, size);
    for (const combo of combos) {
      const result = evaluateHand(combo);
      const score = calculateScore(result, combo, ownedJokers);
      if (score.total > bestScore) {
        bestScore = score.total;
        bestIds = combo.map(c => c.id);
        bestType = result.type;
      }
    }
  }

  return { selectedIds: bestIds, score: bestScore, handType: bestType };
}

// For shop: estimate value of each joker
export function estimateJokerValue(joker: JokerDef): number {
  // Simple heuristic based on rarity and effect type
  const rarityBonus = joker.rarity === 'legendary' ? 30 : joker.rarity === 'rare' ? 20 : 10;
  return rarityBonus / joker.price;
}

export function findBestShopJoker(shopJokers: JokerDef[]): string | null {
  if (shopJokers.length === 0) return null;
  let best = shopJokers[0];
  let bestVal = estimateJokerValue(best);
  for (const j of shopJokers.slice(1)) {
    const val = estimateJokerValue(j);
    if (val > bestVal) {
      best = j;
      bestVal = val;
    }
  }
  return best.id;
}
