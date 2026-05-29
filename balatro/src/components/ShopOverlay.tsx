import React, { useState } from 'react';
import type { JokerDef } from '../types';
import { JokerCard } from './JokerCard';
import { findBestShopJoker } from '../game/ai';

interface Props {
  shopJokers: JokerDef[];
  money: number;
  ownedJokersCount: number;
  rewardMoney: number;
  onBuy: (joker: JokerDef) => void;
  onSkip: () => void;
  soldJokerIds: string[];
}

export const ShopOverlay: React.FC<Props> = ({
  shopJokers,
  money,
  ownedJokersCount,
  rewardMoney,
  onBuy,
  onSkip,
  soldJokerIds,
}) => {
  const [aiHighlight, setAiHighlight] = useState<string | null>(null);

  const handleAiSuggest = () => {
    const available = shopJokers.filter(j => !soldJokerIds.includes(j.id));
    const best = findBestShopJoker(available);
    setAiHighlight(best);
    setTimeout(() => setAiHighlight(null), 2500);
  };

  const getButtonText = (joker: JokerDef) => {
    if (soldJokerIds.includes(joker.id)) return '已售出';
    if (ownedJokersCount >= 5) return '槽满了';
    if (money < joker.price) return '钱不够';
    return `购买 $${joker.price}`;
  };

  const canBuy = (joker: JokerDef) => {
    return !soldJokerIds.includes(joker.id)
      && ownedJokersCount < 5
      && money >= joker.price;
  };

  return (
    <div style={{
      position: 'absolute',
      inset: 0,
      display: 'flex',
      flexDirection: 'column',
      alignItems: 'center',
      justifyContent: 'center',
      zIndex: 10,
      padding: 24,
    }}>
      {/* Title */}
      <div style={{
        fontFamily: 'var(--font-ui)',
        fontSize: 28,
        fontWeight: 700,
        color: 'var(--gold)',
        marginBottom: 8,
      }}>商店</div>
      <div style={{
        fontFamily: 'var(--font-ui)',
        fontSize: 14,
        color: 'var(--muted)',
        marginBottom: 24,
      }}>
        通关奖励到账！金币 ${rewardMoney} · Joker 槽 {ownedJokersCount}/5
      </div>

      {/* Joker cards row */}
      <div style={{
        display: 'flex',
        gap: 16,
        marginBottom: 24,
        flexWrap: 'wrap',
        justifyContent: 'center',
      }}>
        {shopJokers.map(joker => (
          <div key={joker.id} style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 10 }}>
            <JokerCard
              joker={joker}
              highlight={aiHighlight === joker.id}
            />
            <button
              className="px-btn btn-buy"
              onClick={() => onBuy(joker)}
              disabled={!canBuy(joker)}
              style={{ width: 140 }}
            >
              {getButtonText(joker)}
            </button>
          </div>
        ))}
      </div>

      {/* Bottom buttons */}
      <div style={{ display: 'flex', gap: 12, alignItems: 'center' }}>
        <button
          className="px-btn btn-ai"
          onClick={handleAiSuggest}
          style={{ fontSize: 14 }}
        >
          🤖 AI 建议
        </button>
        <button
          className="px-btn btn-skip"
          onClick={onSkip}
          style={{ minWidth: 160 }}
        >
          跳过 →
        </button>
      </div>
    </div>
  );
};
