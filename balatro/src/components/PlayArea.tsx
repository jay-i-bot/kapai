import React from 'react';
import type { Card } from '../types';
import { PlayingCard } from './PlayingCard';

interface Props {
  playedCards: Card[];
  handTypeName: string;
  deckCount: number;
  deckRef: React.RefObject<HTMLDivElement | null>;
}

export const PlayArea: React.FC<Props> = ({ playedCards, handTypeName, deckCount, deckRef }) => {
  return (
    <div style={{
      flex: 1,
      position: 'relative',
      padding: '12px 16px',
      display: 'flex',
      flexDirection: 'column',
      borderBottom: '1px solid rgba(74,107,255,.15)',
      minHeight: 0,
    }}>
      {/* Header row */}
      <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 8, flexShrink: 0 }}>
        <span style={{
          fontFamily: 'var(--font-ui)',
          fontSize: 13,
          fontWeight: 700,
          color: 'var(--muted)',
        }}>出牌区</span>
        {handTypeName && (
          <span style={{
            fontFamily: 'var(--font-ui)',
            fontSize: 16,
            fontWeight: 700,
            color: '#4a6bff',
          }}>
            {handTypeName}
          </span>
        )}
      </div>

      {/* Played cards or empty state */}
      <div style={{
        flex: 1,
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        gap: 10,
      }}>
        {playedCards.length === 0 ? (
          <div style={{
            fontFamily: 'var(--font-ui)',
            fontSize: 14,
            color: 'rgba(138,155,191,.55)',
          }}>
            选择手牌组成牌型（1-5 张）
          </div>
        ) : (
          playedCards.map(card => (
            <PlayingCard
              key={card.id}
              card={card}
              selected={false}
              disabled
            />
          ))
        )}
      </div>

      {/* Deck pile - absolute positioned bottom-right */}
      <div
        ref={deckRef}
        id="deck-pile"
        style={{
          position: 'absolute',
          bottom: 16,
          right: 16,
          zIndex: 2,
          pointerEvents: 'none',
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          gap: 4,
        }}
      >
        {/* 3-layer card stack */}
        <div style={{ position: 'relative', width: 90, height: 130 }}>
          {[2, 1, 0].map(offset => (
            <div
              key={offset}
              style={{
                position: 'absolute',
                width: 90,
                height: 130,
                borderRadius: 8,
                border: '2px solid rgba(100,60,180,.6)',
                top: offset * 2,
                left: offset * 2,
                boxShadow: '0 2px 8px rgba(0,0,0,.5)',
                overflow: 'hidden',
                backgroundImage: `url(${import.meta.env.BASE_URL}kabei.jpg)`,
                backgroundSize: 'cover',
                backgroundPosition: 'center',
              }}
            />
          ))}
        </div>
        <div style={{
          fontFamily: 'var(--font-num)',
          fontSize: 14,
          color: 'var(--gold)',
          letterSpacing: '1px',
        }}>
          {deckCount}/52
        </div>
      </div>
    </div>
  );
};
