import type { Card, HandResult, JokerDef } from '../types';

export interface ScoreResult {
  chips: number;
  mult: number;
  total: number;
  cardChips: number; // sum of card values
}

export function calculateScore(
  handResult: HandResult,
  playedCards: Card[],
  ownedJokers: JokerDef[]
): ScoreResult {
  const cardChips = playedCards.reduce((sum, c) => sum + c.value, 0);
  let chips = handResult.baseChips + cardChips;
  let mult = handResult.baseMult;

  // Apply joker effects in order
  for (const joker of ownedJokers) {
    const result = joker.effect(chips, mult, playedCards, handResult.type);
    chips = result.chips;
    mult = result.mult;
  }

  return {
    chips,
    mult,
    total: chips * mult,
    cardChips,
  };
}
