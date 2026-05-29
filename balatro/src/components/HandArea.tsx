import React from 'react';
import type { Card } from '../types';
import { PlayingCard } from './PlayingCard';

interface Props {
  hand: Card[];
  selectedIds: string[];
  discardsLeft: number;
  isAnimating: boolean;
  isAiThinking: boolean;
  onToggleSelect: (id: string) => void;
  onPlay: () => void;
  onDiscard: () => void;
  onSortByRank: () => void;
  onSortBySuit: () => void;
  onAiPlay: () => void;
  cardRefs: React.MutableRefObject<(HTMLDivElement | null)[]>;
}

export const HandArea: React.FC<Props> = ({
  hand,
  selectedIds,
  discardsLeft,
  isAnimating,
  isAiThinking,
  onToggleSelect,
  onPlay,
  onDiscard,
  onSortByRank,
  onSortBySuit,
  onAiPlay,
  cardRefs,
}) => {
  const selectedCount = selectedIds.length;
  const canPlay = selectedCount >= 1 && selectedCount <= 5 && !isAnimating;
  const canDiscard = selectedCount >= 1 && discardsLeft > 0 && !isAnimating;

  return (
    <div style={{
      height: 280,
      padding: '8px 16px 16px',
      paddingTop: 36,
      display: 'flex',
      flexDirection: 'column',
      paddingRight: 130 + 16, // space for deck
    }}>
      {/* Header */}
      <div style={{
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        marginBottom: 8,
        flexShrink: 0,
      }}>
        <span style={{
          fontFamily: 'var(--font-ui)',
          fontSize: 14,
          fontWeight: 700,
          color: 'var(--gold)',
        }}>手牌</span>
        <span style={{
          fontFamily: 'var(--font-ui)',
          fontSize: 13,
          fontWeight: 700,
          color: 'var(--muted)',
        }}>已选 {selectedCount} / 5 张</span>
      </div>

      {/* Cards row */}
      <div style={{
        display: 'flex',
        gap: 8,
        justifyContent: 'center',
        alignItems: 'flex-end',
        flex: 1,
        overflow: 'hidden',
      }}>
        {hand.map((card, i) => (
          <div
            key={card.id}
            ref={(el) => { cardRefs.current[i] = el; }}
            data-card-index={i}
          >
            <PlayingCard
              card={card}
              selected={selectedIds.includes(card.id)}
              onClick={() => !isAnimating && onToggleSelect(card.id)}
              disabled={isAnimating}
            />
          </div>
        ))}
      </div>

      {/* Action buttons */}
      <div style={{
        display: 'flex',
        gap: 8,
        marginTop: 8,
        flexShrink: 0,
        flexWrap: 'nowrap',
        alignItems: 'center',
      }}>
        <button
          className="px-btn btn-play"
          onClick={onPlay}
          disabled={!canPlay}
        >
          出牌 ({selectedCount})
        </button>
        <button
          className="px-btn btn-discard-style"
          onClick={onDiscard}
          disabled={!canDiscard}
        >
          弃牌 ({discardsLeft})
        </button>
        <button
          className="px-btn btn-sort"
          onClick={onSortByRank}
          disabled={isAnimating}
          style={{ fontSize: 14, padding: '14px 16px' }}
        >
          按点排序
        </button>
        <button
          className="px-btn btn-sort"
          onClick={onSortBySuit}
          disabled={isAnimating}
          style={{ fontSize: 14, padding: '14px 16px' }}
        >
          按花排序
        </button>
        <button
          className={`px-btn btn-ai${isAiThinking ? ' ai-thinking' : ''}`}
          onClick={onAiPlay}
          disabled={isAnimating || isAiThinking}
          style={{ marginLeft: 'auto' }}
        >
          {isAiThinking ? '🤔 AI 思考中…' : '🤖 AI 出牌'}
        </button>
      </div>
    </div>
  );
};
