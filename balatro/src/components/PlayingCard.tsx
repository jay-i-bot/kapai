import React from 'react';
import type { Card } from '../types';

interface Props {
  card: Card;
  selected: boolean;
  onClick?: () => void;
  style?: React.CSSProperties;
  disabled?: boolean;
}

const SUIT_COLORS: Record<string, string> = {
  '♥': '#e05555',
  '♦': '#e05555',
  '♠': '#1a1a2e',
  '♣': '#1a1a2e',
};

export const PlayingCard: React.FC<Props> = ({ card, selected, onClick, style, disabled }) => {
  const color = SUIT_COLORS[card.suit] || '#1a1a2e';

  return (
    <div
      data-card-id={card.id}
      onClick={disabled ? undefined : onClick}
      style={{
        width: 100,
        height: 145,
        borderRadius: 10,
        background: 'linear-gradient(145deg, #fff8e1 0%, #f7e9c4 100%)',
        border: `2px solid #3a2a10`,
        position: 'relative',
        cursor: disabled ? 'default' : 'pointer',
        transform: selected ? 'translateY(-28px)' : 'translateY(0)',
        transition: 'transform 0.18s ease, box-shadow 0.18s ease',
        boxShadow: selected
          ? '0 0 0 2px #4a6bff, 0 0 16px rgba(74,107,255,.7), 0 4px 16px rgba(0,0,0,.4)'
          : '0 4px 12px rgba(0,0,0,.4), 0 1px 0 rgba(255,255,255,.15)',
        flexShrink: 0,
        userSelect: 'none',
        ...style,
      }}
    >
      {/* Top-left corner */}
      <div style={{
        position: 'absolute',
        top: 5,
        left: 7,
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'flex-start',
        lineHeight: 1.1,
      }}>
        <span style={{
          fontFamily: 'Inter, sans-serif',
          fontWeight: 900,
          fontSize: card.rank === '10' ? 14 : 16,
          color,
          letterSpacing: '-0.5px',
        }}>
          {card.rank}
        </span>
        <span style={{
          fontSize: 14,
          color,
          lineHeight: 1,
        }}>
          {card.suit}
        </span>
      </div>

      {/* Center */}
      <div style={{
        position: 'absolute',
        top: '50%',
        left: '50%',
        transform: 'translate(-50%, -50%)',
        fontSize: 36,
        color,
        userSelect: 'none',
      }}>
        {card.suit}
      </div>

      {/* Bottom-right corner (rotated) */}
      <div style={{
        position: 'absolute',
        bottom: 5,
        right: 7,
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'flex-end',
        lineHeight: 1.1,
        transform: 'rotate(180deg)',
      }}>
        <span style={{
          fontFamily: 'Inter, sans-serif',
          fontWeight: 900,
          fontSize: card.rank === '10' ? 14 : 16,
          color,
          letterSpacing: '-0.5px',
        }}>
          {card.rank}
        </span>
        <span style={{
          fontSize: 14,
          color,
          lineHeight: 1,
        }}>
          {card.suit}
        </span>
      </div>
    </div>
  );
};
