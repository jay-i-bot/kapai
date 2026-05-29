import React from 'react';
import type { JokerDef } from '../types';

interface Props {
  won: boolean;
  money: number;
  ownedJokers: JokerDef[];
  onRestart: () => void;
}

export const EndOverlay: React.FC<Props> = ({ won, money, ownedJokers, onRestart }) => {
  return (
    <div style={{
      position: 'absolute',
      inset: 0,
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      zIndex: 20,
      background: 'rgba(5,8,24,.7)',
      backdropFilter: 'blur(4px)',
    }}>
      <div style={{
        background: 'linear-gradient(145deg, #1e3068, #0a1438)',
        border: '2px solid var(--sb-blue)',
        borderRadius: 16,
        padding: 36,
        width: 400,
        textAlign: 'center',
        boxShadow: '0 20px 60px rgba(0,0,0,.6)',
      }}>
        <div style={{
          fontFamily: 'var(--font-ui)',
          fontSize: 32,
          fontWeight: won ? 900 : 800,
          color: won ? 'var(--gold)' : '#ef4444',
          marginBottom: 16,
          letterSpacing: '-0.5px',
        }}>
          {won ? '🎉 通关全部' : '💀 失败'}
        </div>

        <div style={{
          fontFamily: 'var(--font-ui)',
          fontSize: 16,
          color: 'var(--muted)',
          marginBottom: 8,
        }}>
          最终金币
        </div>
        <div style={{
          fontFamily: 'var(--font-num)',
          fontSize: 48,
          color: 'var(--money)',
          marginBottom: 20,
          lineHeight: 1,
        }}>
          ${money}
        </div>

        {ownedJokers.length > 0 && (
          <div style={{ marginBottom: 24 }}>
            <div style={{
              fontFamily: 'var(--font-ui)',
              fontSize: 13,
              color: 'var(--muted)',
              marginBottom: 10,
            }}>持有 Joker</div>
            <div style={{
              display: 'flex',
              gap: 8,
              justifyContent: 'center',
              flexWrap: 'wrap',
            }}>
              {ownedJokers.map(j => (
                <div key={j.id} style={{
                  background: 'rgba(255,255,255,.05)',
                  borderRadius: 8,
                  padding: '6px 12px',
                  fontFamily: 'var(--font-ui)',
                  fontSize: 13,
                  color: 'var(--text)',
                }}>
                  {j.art} {j.name}
                </div>
              ))}
            </div>
          </div>
        )}

        <button
          className="px-btn btn-restart"
          onClick={onRestart}
          style={{ width: '100%' }}
        >
          重新开始
        </button>
      </div>
    </div>
  );
};
