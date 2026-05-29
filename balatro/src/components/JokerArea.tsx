import React from 'react';
import type { JokerDef } from '../types';
import { JokerCard, EmptyJokerSlot } from './JokerCard';

const MAX_JOKERS = 5;

interface Props {
  jokers: JokerDef[];
  jokerRefs?: React.MutableRefObject<(HTMLDivElement | null)[]>;
}

export const JokerArea: React.FC<Props> = ({ jokers, jokerRefs }) => {
  const slots = Array(MAX_JOKERS).fill(null);

  return (
    <div style={{
      height: 230,
      padding: '12px 16px',
      display: 'flex',
      flexDirection: 'column',
      borderBottom: '1px solid rgba(74,107,255,.15)',
    }}>
      {/* Title */}
      <div style={{
        fontFamily: 'var(--font-pixel)',
        fontSize: 14,
        color: 'var(--gold)',
        textShadow: '2px 2px 0 #000',
        marginBottom: 10,
        flexShrink: 0,
      }}>
        JOKERS · {jokers.length}/{MAX_JOKERS}
      </div>

      {/* Joker slots */}
      <div style={{
        display: 'flex',
        gap: 10,
        alignItems: 'flex-start',
        overflow: 'hidden',
      }}>
        {slots.map((_, i) => {
          const joker = jokers[i];
          if (joker) {
            return (
              <JokerCard
                key={joker.id}
                joker={joker}
                jokerRef={jokerRefs
                  ? (el) => { jokerRefs.current[i] = el; }
                  : undefined}
              />
            );
          }
          return <EmptyJokerSlot key={`empty-${i}`} />;
        })}
      </div>
    </div>
  );
};
