// All type definitions for the Balatro-style card game

export type Suit = '♠' | '♥' | '♦' | '♣';
export type Rank = 'A' | '2' | '3' | '4' | '5' | '6' | '7' | '8' | '9' | '10' | 'J' | 'Q' | 'K';

export interface Card {
  id: string;
  suit: Suit;
  rank: Rank;
  value: number; // A=11, J/Q/K=10, others=face value
}

export type HandType =
  | '同花顺'
  | '四条'
  | '葫芦'
  | '同花'
  | '顺子'
  | '三条'
  | '两对'
  | '对子'
  | '高牌';

export interface HandResult {
  type: HandType;
  baseChips: number;
  baseMult: number;
}

export type JokerRarity = 'common' | 'rare' | 'legendary';

export interface JokerDef {
  id: string;
  name: string;
  rarity: JokerRarity;
  price: number;
  art: string;
  description: string;
  // effect modifies (chips, mult) given played cards and hand type
  effect: (chips: number, mult: number, playedCards: Card[], handType: HandType) => { chips: number; mult: number };
}

export interface Blind {
  name: string;
  target: number;
  icon: string;
}

export type GamePhase = 'playing' | 'shop' | 'won' | 'lost';

export type AnimSpeed = 'slow' | 'normal' | 'fast';

export interface Settings {
  bgmVolume: number;
  sfxVolume: number;
  animSpeed: AnimSpeed;
  showFormulaPreview: boolean;
}

export interface GameState {
  phase: GamePhase;
  deck: Card[];
  hand: Card[];
  playedCards: Card[];
  selectedIds: string[];
  handsLeft: number;
  discardsLeft: number;
  roundScore: number;
  currentBlindIndex: number;
  money: number;
  ownedJokers: JokerDef[];
  shopJokers: JokerDef[];
  currentHandResult: HandResult | null;
  currentChips: number;
  currentMult: number;
  isAnimating: boolean;
}
