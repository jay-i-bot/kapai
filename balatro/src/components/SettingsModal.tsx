import React from 'react';
import type { Settings, AnimSpeed } from '../types';

interface Props {
  settings: Settings;
  onUpdate: (patch: Partial<Settings>) => void;
  onClose: () => void;
}

export const SettingsModal: React.FC<Props> = ({ settings, onUpdate, onClose }) => {
  return (
    <div
      style={{
        position: 'fixed',
        inset: 0,
        background: 'rgba(0,0,0,.4)',
        zIndex: 200,
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
      }}
      onClick={onClose}
    >
      <div
        style={{
          width: 380,
          background: 'linear-gradient(145deg, #1e3068, #0a1438)',
          border: '2px solid var(--sb-blue)',
          borderRadius: 14,
          padding: 28,
          boxShadow: '0 24px 64px rgba(0,0,0,.6)',
        }}
        onClick={e => e.stopPropagation()}
      >
        {/* Title row */}
        <div style={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          marginBottom: 24,
        }}>
          <div style={{
            fontFamily: 'var(--font-ui)',
            fontSize: 20,
            fontWeight: 800,
            color: 'var(--gold)',
          }}>⚙️ 设置</div>
          <button
            onClick={onClose}
            style={{
              background: 'transparent',
              border: 'none',
              color: 'var(--muted)',
              fontSize: 22,
              cursor: 'pointer',
              padding: 4,
              lineHeight: 1,
            }}
          >×</button>
        </div>

        {/* BGM Volume */}
        <div style={{ marginBottom: 20 }}>
          <div style={{
            display: 'flex',
            justifyContent: 'space-between',
            marginBottom: 8,
          }}>
            <label style={{
              fontFamily: 'var(--font-ui)',
              fontSize: 14,
              fontWeight: 600,
              color: 'var(--text)',
            }}>BGM 音量</label>
            <span style={{
              fontFamily: 'var(--font-num)',
              fontSize: 18,
              color: 'var(--gold)',
            }}>{settings.bgmVolume}</span>
          </div>
          <input
            type="range"
            min={0}
            max={100}
            value={settings.bgmVolume}
            onChange={e => onUpdate({ bgmVolume: parseInt(e.target.value) })}
            style={{ width: '100%', accentColor: 'var(--sb-blue)' }}
          />
        </div>

        {/* SFX Volume */}
        <div style={{ marginBottom: 20 }}>
          <div style={{
            display: 'flex',
            justifyContent: 'space-between',
            marginBottom: 8,
          }}>
            <label style={{
              fontFamily: 'var(--font-ui)',
              fontSize: 14,
              fontWeight: 600,
              color: 'var(--text)',
            }}>SFX 音量</label>
            <span style={{
              fontFamily: 'var(--font-num)',
              fontSize: 18,
              color: 'var(--gold)',
            }}>{settings.sfxVolume}</span>
          </div>
          <input
            type="range"
            min={0}
            max={100}
            value={settings.sfxVolume}
            onChange={e => onUpdate({ sfxVolume: parseInt(e.target.value) })}
            style={{ width: '100%', accentColor: 'var(--sb-blue)' }}
          />
        </div>

        {/* Animation Speed */}
        <div style={{ marginBottom: 20 }}>
          <div style={{
            fontFamily: 'var(--font-ui)',
            fontSize: 14,
            fontWeight: 600,
            color: 'var(--text)',
            marginBottom: 10,
          }}>动画速度</div>
          <div style={{ display: 'flex', gap: 8 }}>
            {(['slow', 'normal', 'fast'] as AnimSpeed[]).map(speed => {
              const labels = { slow: '慢', normal: '普通', fast: '快' };
              return (
                <label
                  key={speed}
                  style={{
                    flex: 1,
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    gap: 6,
                    padding: '8px 12px',
                    borderRadius: 8,
                    background: settings.animSpeed === speed
                      ? 'rgba(74,107,255,.3)'
                      : 'rgba(255,255,255,.05)',
                    border: settings.animSpeed === speed
                      ? '1px solid var(--sb-blue)'
                      : '1px solid rgba(255,255,255,.1)',
                    cursor: 'pointer',
                    fontFamily: 'var(--font-ui)',
                    fontSize: 13,
                    fontWeight: 600,
                    color: settings.animSpeed === speed ? 'var(--sb-blue)' : 'var(--muted)',
                    transition: 'all 0.15s',
                  }}
                >
                  <input
                    type="radio"
                    name="animSpeed"
                    value={speed}
                    checked={settings.animSpeed === speed}
                    onChange={() => onUpdate({ animSpeed: speed })}
                    style={{ display: 'none' }}
                  />
                  {labels[speed]}
                </label>
              );
            })}
          </div>
        </div>

        {/* Formula Preview Toggle */}
        <div style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          padding: '12px 0',
          borderTop: '1px solid rgba(74,107,255,.2)',
        }}>
          <div style={{
            fontFamily: 'var(--font-ui)',
            fontSize: 14,
            fontWeight: 600,
            color: 'var(--text)',
          }}>显示出牌公式预览</div>
          <div
            onClick={() => onUpdate({ showFormulaPreview: !settings.showFormulaPreview })}
            style={{
              width: 44,
              height: 24,
              borderRadius: 12,
              background: settings.showFormulaPreview
                ? 'var(--sb-blue)'
                : 'rgba(255,255,255,.15)',
              cursor: 'pointer',
              position: 'relative',
              transition: 'background 0.2s',
              flexShrink: 0,
            }}
          >
            <div style={{
              position: 'absolute',
              top: 2,
              left: settings.showFormulaPreview ? 22 : 2,
              width: 20,
              height: 20,
              borderRadius: '50%',
              background: '#fff',
              transition: 'left 0.2s',
              boxShadow: '0 1px 4px rgba(0,0,0,.3)',
            }} />
          </div>
        </div>

        {/* Close button */}
        <button
          className="px-btn btn-skip"
          onClick={onClose}
          style={{ width: '100%', marginTop: 16, fontSize: 14 }}
        >
          关闭
        </button>
      </div>
    </div>
  );
};
