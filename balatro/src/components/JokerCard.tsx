import React from 'react';
import type { JokerDef } from '../types';

const RARITY_COLORS = {
  common: '#6cb4d3',
  rare: '#e34b6f',
  legendary: '#b577ff',
};

const RARITY_LABELS = {
  common: '普通',
  rare: '稀有',
  legendary: '传说',
};

interface Props {
  joker: JokerDef;
  highlight?: boolean;
  style?: React.CSSProperties;
  jokerRef?: React.Ref<HTMLDivElement>;
}

export const JokerCard: React.FC<Props> = ({ joker, highlight, style, jokerRef }) => {
  const rarityColor = RARITY_COLORS[joker.rarity];

  return (
    <div
      ref={jokerRef}
      data-joker-id={joker.id}
      style={{
        width: 140,
        height: 200,
        borderRadius: 12,
        background: 'linear-gradient(145deg, #fff8e1 0%, #f7e9c4 100%)',
        border: '2px solid #3a2a10',
        position: 'relative',
        overflow: 'hidden',
        flexShrink: 0,
        boxShadow: highlight
          ? `0 0 0 2px ${rarityColor}, 0 0 20px ${rarityColor}80, 0 4px 16px rgba(0,0,0,.5)`
          : '0 4px 12px rgba(0,0,0,.4)',
        transition: 'box-shadow 0.2s ease, transform 0.2s ease',
        ...style,
      }}
    >
      {/* Rarity corner decorations */}
      {/* Top-left */}
      <div style={{
        position: 'absolute',
        top: 0, left: 0,
        width: 24, height: 24,
        borderTop: `3px solid ${rarityColor}`,
        borderLeft: `3px solid ${rarityColor}`,
        borderRadius: '12px 0 0 0',
      }} />
      {/* Top-right */}
      <div style={{
        position: 'absolute',
        top: 0, right: 0,
        width: 24, height: 24,
        borderTop: `3px solid ${rarityColor}`,
        borderRight: `3px solid ${rarityColor}`,
        borderRadius: '0 12px 0 0',
      }} />
      {/* Bottom-left */}
      <div style={{
        position: 'absolute',
        bottom: 0, left: 0,
        width: 24, height: 24,
        borderBottom: `3px solid ${rarityColor}`,
        borderLeft: `3px solid ${rarityColor}`,
        borderRadius: '0 0 0 12px',
      }} />
      {/* Bottom-right */}
      <div style={{
        position: 'absolute',
        bottom: 0, right: 0,
        width: 24, height: 24,
        borderBottom: `3px solid ${rarityColor}`,
        borderRight: `3px solid ${rarityColor}`,
        borderRadius: '0 0 12px 0',
      }} />

      {/* Rarity label top */}
      <div style={{
        position: 'absolute',
        top: 8,
        left: '50%',
        transform: 'translateX(-50%)',
        fontSize: 10,
        fontFamily: 'Inter, sans-serif',
        fontWeight: 700,
        color: rarityColor,
        letterSpacing: '1px',
        whiteSpace: 'nowrap',
      }}>
        {RARITY_LABELS[joker.rarity]}
      </div>

      {/* Art - emoji */}
      <div style={{
        position: 'absolute',
        top: '50%',
        left: '50%',
        transform: 'translate(-50%, -58%)',
        fontSize: 52,
        textAlign: 'center',
      }}>
        {joker.art}
      </div>

      {/* Name */}
      <div style={{
        position: 'absolute',
        bottom: 32,
        left: 0,
        right: 0,
        textAlign: 'center',
        fontFamily: 'Inter, sans-serif',
        fontWeight: 800,
        fontSize: 13,
        color: '#1a0f24',
        padding: '0 6px',
        letterSpacing: '0.3px',
      }}>
        {joker.name}
      </div>

      {/* Description */}
      <div style={{
        position: 'absolute',
        bottom: 8,
        left: 0,
        right: 0,
        textAlign: 'center',
        fontFamily: 'Inter, sans-serif',
        fontSize: 10,
        color: '#5a4a2a',
        padding: '0 6px',
        lineHeight: 1.3,
      }}>
        {joker.description}
      </div>
    </div>
  );
};

interface EmptySlotProps {
  style?: React.CSSProperties;
}

export const EmptyJokerSlot: React.FC<EmptySlotProps> = ({ style }) => (
  <div style={{
    width: 140,
    height: 200,
    borderRadius: 12,
    border: '2px dashed rgba(100,120,200,.4)',
    background: 'rgba(30,48,104,.2)',
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
    justifyContent: 'center',
    flexShrink: 0,
    ...style,
  }}>
    <span style={{
      fontFamily: 'Inter, sans-serif',
      fontSize: 24,
      color: 'rgba(138,155,191,.5)',
      lineHeight: 1,
    }}>+</span>
    <span style={{
      fontFamily: 'Inter, sans-serif',
      fontSize: 12,
      color: 'rgba(138,155,191,.5)',
      marginTop: 6,
    }}>空槽</span>
  </div>
);
