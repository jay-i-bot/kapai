import React from 'react';
import type { Blind, HandResult } from '../types';

interface Props {
  blind: Blind;
  roundScore: number;
  handsLeft: number;
  discardsLeft: number;
  money: number;
  currentBlindIndex: number;
  handResult: HandResult | null;
  currentChips: number;
  currentMult: number;
  onRestart: () => void;
}

export const Sidebar: React.FC<Props> = ({
  blind,
  roundScore,
  handsLeft,
  discardsLeft,
  money,
  currentBlindIndex,
  handResult,
  currentChips,
  currentMult,
  onRestart,
}) => {
  const progress = Math.min(1, roundScore / blind.target);
  const progressPct = `${(progress * 100).toFixed(1)}%`;
  const rewardMoney = 5 + handsLeft * 1;

  return (
    <div style={{
      width: 'min(28vw, 480px)',
      minWidth: 280,
      height: '100%',
      background: 'linear-gradient(180deg, #1a2858 0%, #0f1c40 100%)',
      borderRight: '1px solid rgba(74,107,255,.2)',
      display: 'flex',
      flexDirection: 'column',
      padding: '16px 14px',
      gap: 12,
      overflowY: 'auto',
      flexShrink: 0,
    }}>
      {/* Logo */}
      <div style={{
        fontFamily: 'var(--font-pixel)',
        fontSize: 18,
        color: 'var(--gold)',
        textShadow: '2px 2px 0 #000, -1px -1px 0 #000',
        letterSpacing: '1px',
        textAlign: 'center',
        paddingBottom: 8,
        borderBottom: '1px solid rgba(74,107,255,.2)',
      }}>
        🃏 Balatro
      </div>

      {/* Blind panel */}
      <div style={{
        background: 'rgba(5,8,24,.4)',
        borderRadius: 10,
        padding: '10px 12px',
        border: '1px solid rgba(74,107,255,.2)',
      }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 4 }}>
          <span style={{ fontSize: 22 }}>{blind.icon}</span>
          <span style={{
            fontFamily: 'var(--font-ui)',
            fontSize: 18,
            fontWeight: 700,
            color: 'var(--text)',
          }}>{blind.name}</span>
        </div>
        <div style={{
          fontFamily: 'var(--font-num)',
          fontSize: 28,
          color: 'var(--gold)',
          lineHeight: 1,
        }}>
          目标: {blind.target.toLocaleString()}
        </div>
        <div style={{
          fontFamily: 'var(--font-ui)',
          fontSize: 13,
          color: 'var(--gold)',
          opacity: 0.8,
          marginTop: 2,
        }}>
          通关奖励 ${rewardMoney}
        </div>
      </div>

      {/* Round Score */}
      <div style={{
        background: 'rgba(5,8,24,.4)',
        borderRadius: 10,
        padding: '10px 12px',
        border: '1px solid rgba(74,107,255,.2)',
      }}>
        <div style={{
          fontFamily: 'var(--font-ui)',
          fontSize: 13,
          color: 'var(--muted)',
          marginBottom: 2,
        }}>本轮得分</div>
        <div
          id="sidebar-score"
          style={{
            fontFamily: 'var(--font-num)',
            fontSize: 44,
            color: 'var(--text)',
            lineHeight: 1,
            letterSpacing: '2px',
          }}
        >
          {roundScore.toLocaleString()}
        </div>
        {/* Progress bar */}
        <div style={{
          marginTop: 6,
          height: 8,
          borderRadius: 4,
          background: 'rgba(10,20,56,.6)',
          overflow: 'hidden',
          border: '1px solid rgba(74,107,255,.2)',
        }}>
          <div style={{
            height: '100%',
            width: progressPct,
            borderRadius: 4,
            background: progress >= 1
              ? 'linear-gradient(90deg, #34d399, #10b981)'
              : 'linear-gradient(90deg, #4a6bff, #818cf8)',
            transition: 'width 0.6s ease',
          }} />
        </div>
        <div style={{
          fontFamily: 'var(--font-ui)',
          fontSize: 11,
          color: 'var(--muted)',
          marginTop: 3,
          textAlign: 'right',
        }}>
          {roundScore.toLocaleString()} / {blind.target.toLocaleString()}
        </div>
      </div>

      {/* HAND score display */}
      <div style={{
        background: 'rgba(5,8,24,.4)',
        borderRadius: 10,
        padding: '10px 12px',
        border: '1px solid rgba(74,107,255,.2)',
      }}>
        <div style={{
          fontFamily: 'var(--font-ui)',
          fontSize: 14,
          fontWeight: 700,
          color: 'var(--text)',
          marginBottom: 6,
          textAlign: 'center',
        }}>
          {handResult ? handResult.type : '— 选牌出牌 —'}
        </div>
        {handResult ? (
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 6 }}>
            {/* Chips block */}
            <div
              id="sidebar-chips"
              style={{
                background: 'linear-gradient(135deg, var(--chips-from), var(--chips-to))',
                borderRadius: 8,
                padding: '6px 10px',
                minWidth: 60,
                textAlign: 'center',
                boxShadow: '0 2px 8px rgba(77,214,255,.3)',
              }}
            >
              <div style={{
                fontFamily: 'var(--font-ui)',
                fontSize: 10,
                fontWeight: 700,
                color: 'rgba(255,255,255,.8)',
                letterSpacing: '1px',
              }}>筹码</div>
              <div style={{
                fontFamily: 'var(--font-pixel)',
                fontSize: 28,
                color: '#fff',
                lineHeight: 1.1,
              }}>
                {currentChips}
              </div>
            </div>

            <span style={{
              fontFamily: 'var(--font-ui)',
              fontSize: 18,
              fontWeight: 900,
              color: 'var(--muted)',
            }}>×</span>

            {/* Mult block */}
            <div
              id="sidebar-mult"
              style={{
                background: 'linear-gradient(135deg, var(--mult-from), var(--mult-to))',
                borderRadius: 8,
                padding: '6px 10px',
                minWidth: 60,
                textAlign: 'center',
                boxShadow: '0 2px 8px rgba(255,136,68,.3)',
              }}
            >
              <div style={{
                fontFamily: 'var(--font-ui)',
                fontSize: 10,
                fontWeight: 700,
                color: 'rgba(255,255,255,.8)',
                letterSpacing: '1px',
              }}>倍率</div>
              <div style={{
                fontFamily: 'var(--font-pixel)',
                fontSize: 28,
                color: '#fff',
                lineHeight: 1.1,
              }}>
                {currentMult}
              </div>
            </div>
          </div>
        ) : (
          <div style={{
            textAlign: 'center',
            fontFamily: 'var(--font-ui)',
            fontSize: 13,
            color: 'var(--muted)',
            padding: '4px 0',
          }}>
            选择牌后出牌查看
          </div>
        )}
      </div>

      {/* Hands / Discards */}
      <div style={{ display: 'flex', gap: 8 }}>
        <div style={{
          flex: 1,
          background: 'rgba(5,8,24,.4)',
          borderRadius: 10,
          padding: '8px 10px',
          border: '1px solid rgba(74,107,255,.2)',
          textAlign: 'center',
        }}>
          <div style={{
            fontFamily: 'var(--font-ui)',
            fontSize: 11,
            color: 'var(--muted)',
            marginBottom: 2,
          }}>手数</div>
          <div style={{
            fontFamily: 'var(--font-num)',
            fontSize: 34,
            color: '#62d18b',
            lineHeight: 1,
          }}>{handsLeft}</div>
        </div>
        <div style={{
          flex: 1,
          background: 'rgba(5,8,24,.4)',
          borderRadius: 10,
          padding: '8px 10px',
          border: '1px solid rgba(74,107,255,.2)',
          textAlign: 'center',
        }}>
          <div style={{
            fontFamily: 'var(--font-ui)',
            fontSize: 11,
            color: 'var(--muted)',
            marginBottom: 2,
          }}>弃牌</div>
          <div style={{
            fontFamily: 'var(--font-num)',
            fontSize: 34,
            color: '#ff5544',
            lineHeight: 1,
          }}>{discardsLeft}</div>
        </div>
      </div>

      {/* Money */}
      <div style={{
        background: 'var(--inset)',
        borderRadius: 10,
        padding: '10px 14px',
        border: '1px solid rgba(255,200,87,.2)',
        textAlign: 'center',
      }}>
        <span style={{
          fontFamily: 'var(--font-pixel)',
          fontSize: 14,
          color: 'var(--money)',
        }}>$</span>
        <span style={{
          fontFamily: 'var(--font-num)',
          fontSize: 44,
          color: 'var(--money)',
          lineHeight: 1,
          marginLeft: 4,
        }}>{money}</span>
      </div>

      {/* Blind / Round info */}
      <div style={{
        fontFamily: 'var(--font-ui)',
        fontSize: 13,
        color: 'var(--muted)',
        textAlign: 'center',
      }}>
        <span style={{ color: 'var(--gold)' }}>第 {currentBlindIndex + 1} 关</span>
        {' · '}
        <span style={{ color: 'var(--sb-blue)' }}>
          {currentBlindIndex === 0 ? '小盲注' : currentBlindIndex === 1 ? '中盲注' : '大盲注'}
        </span>
      </div>

      {/* Spacer */}
      <div style={{ flex: 1 }} />

      {/* Restart button */}
      <button
        className="px-btn btn-restart"
        onClick={onRestart}
        style={{ width: '100%', fontSize: 14 }}
      >
        重新开始
      </button>
    </div>
  );
};
