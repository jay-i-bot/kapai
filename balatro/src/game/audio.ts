// Web Audio API 音效引擎
// 全部音效通过程序合成，零外部文件依赖

let ctx: AudioContext | null = null;

// sfxVolume 从 0-1，对应外部 0-100 的设置值
// 默认读 localStorage 里的 balatro.settings
function readInitialVolume(): number {
  try {
    const saved = localStorage.getItem('balatro.settings');
    if (saved) {
      const parsed = JSON.parse(saved);
      if (typeof parsed.sfxVolume === 'number') {
        return parsed.sfxVolume / 100;
      }
    }
  } catch {
    // ignore
  }
  return 0.7; // 默认 70%
}

let sfxVolume = readInitialVolume();

function getCtx(): AudioContext {
  if (!ctx) ctx = new AudioContext();
  // 用户首次交互后解锁 autoplay 限制
  if (ctx.state === 'suspended') ctx.resume();
  return ctx;
}

// v 是 0-100 的整数
export function setVolume(v: number) {
  sfxVolume = Math.max(0, Math.min(1, v / 100));
}

// ---------- 工具函数 ----------

/** 创建一个带 gain 的 oscillator，自动在 stopTime 后 disconnect */
function playOsc(
  freq: number,
  type: OscillatorType,
  startTime: number,
  stopTime: number,
  gainValue: number,
  freqEnd?: number,
) {
  const c = getCtx();
  const osc = c.createOscillator();
  const gain = c.createGain();

  osc.type = type;
  osc.frequency.setValueAtTime(freq, startTime);
  if (freqEnd !== undefined) {
    osc.frequency.linearRampToValueAtTime(freqEnd, stopTime);
  }

  gain.gain.setValueAtTime(gainValue * sfxVolume, startTime);
  gain.gain.exponentialRampToValueAtTime(0.001, stopTime);

  osc.connect(gain);
  gain.connect(c.destination);

  osc.start(startTime);
  osc.stop(stopTime);
  osc.onended = () => { osc.disconnect(); gain.disconnect(); };
}

/** 创建白噪声 buffer，用于发牌音 */
function playNoise(
  startTime: number,
  duration: number,
  gainValue: number,
  filterFreq = 4000,
) {
  const c = getCtx();
  const bufferSize = Math.ceil(c.sampleRate * duration);
  const buffer = c.createBuffer(1, bufferSize, c.sampleRate);
  const data = buffer.getChannelData(0);
  for (let i = 0; i < bufferSize; i++) {
    data[i] = Math.random() * 2 - 1;
  }

  const source = c.createBufferSource();
  source.buffer = buffer;

  const filter = c.createBiquadFilter();
  filter.type = 'lowpass';
  filter.frequency.value = filterFreq;

  const gain = c.createGain();
  gain.gain.setValueAtTime(gainValue * sfxVolume, startTime);
  gain.gain.exponentialRampToValueAtTime(0.001, startTime + duration);

  source.connect(filter);
  filter.connect(gain);
  gain.connect(c.destination);

  source.start(startTime);
  source.stop(startTime + duration);
  source.onended = () => { source.disconnect(); filter.disconnect(); gain.disconnect(); };
}

// ---------- P0 音效 ----------

/** 选牌音：短促正弦波，600→800Hz，80ms */
export function playCardSelect() {
  const c = getCtx();
  const now = c.currentTime;
  playOsc(600, 'sine', now, now + 0.08, 0.3, 800);
}

/** 出牌确认音：双音叠加 880+1100Hz，120ms */
export function playPlayCards() {
  const c = getCtx();
  const now = c.currentTime;
  playOsc(880, 'sine', now, now + 0.12, 0.4);
  playOsc(1100, 'sine', now, now + 0.12, 0.4);
}

/** 计分 tick：正弦波，频率随 cardIndex 递增（300→600Hz，每张+30Hz），60ms */
export function playScoreTick(cardIndex: number) {
  const c = getCtx();
  const now = c.currentTime;
  const freq = Math.min(300 + cardIndex * 30, 600);
  playOsc(freq, 'sine', now, now + 0.06, 0.25);
}

/** Joker 触发音：低频扫频 200→500Hz + 泛音，200ms */
export function playJokerTrigger() {
  const c = getCtx();
  const now = c.currentTime;
  // 主音：低频扫频
  playOsc(200, 'sine', now, now + 0.2, 0.5, 500);
  // 泛音：高频小声
  playOsc(600, 'triangle', now, now + 0.15, 0.2, 800);
}

/** 爆分爆发音：复合音，低+高频，渐强再衰减，200ms */
export function playScoreExplode() {
  const c = getCtx();
  const now = c.currentTime;

  // 低频冲击
  const oscLow = c.createOscillator();
  const gainLow = c.createGain();
  oscLow.type = 'sine';
  oscLow.frequency.setValueAtTime(120, now);
  oscLow.frequency.exponentialRampToValueAtTime(60, now + 0.2);
  gainLow.gain.setValueAtTime(0.001, now);
  gainLow.gain.linearRampToValueAtTime(0.6 * sfxVolume, now + 0.05);
  gainLow.gain.exponentialRampToValueAtTime(0.001, now + 0.2);
  oscLow.connect(gainLow);
  gainLow.connect(c.destination);
  oscLow.start(now);
  oscLow.stop(now + 0.2);
  oscLow.onended = () => { oscLow.disconnect(); gainLow.disconnect(); };

  // 高频闪光
  const oscHigh = c.createOscillator();
  const gainHigh = c.createGain();
  oscHigh.type = 'sine';
  oscHigh.frequency.setValueAtTime(1200, now);
  oscHigh.frequency.linearRampToValueAtTime(1800, now + 0.1);
  gainHigh.gain.setValueAtTime(0.001, now);
  gainHigh.gain.linearRampToValueAtTime(0.5 * sfxVolume, now + 0.04);
  gainHigh.gain.exponentialRampToValueAtTime(0.001, now + 0.2);
  oscHigh.connect(gainHigh);
  gainHigh.connect(c.destination);
  oscHigh.start(now);
  oscHigh.stop(now + 0.2);
  oscHigh.onended = () => { oscHigh.disconnect(); gainHigh.disconnect(); };
}

// ---------- P1 音效 ----------

/** 发牌音：短促白噪声+低通滤波，50ms */
export function playDeal() {
  const c = getCtx();
  const now = c.currentTime;
  playNoise(now, 0.05, 0.15, 3000);
}

/** 弃牌音：下滑扫频 400→200Hz，150ms */
export function playDiscard() {
  const c = getCtx();
  const now = c.currentTime;
  playOsc(400, 'sine', now, now + 0.15, 0.3, 200);
}

/** 购买 Joker 音：三音上行琶音 523+659+784Hz，间隔 80ms */
export function playBuyJoker() {
  const c = getCtx();
  const now = c.currentTime;
  const notes = [523, 659, 784];
  notes.forEach((freq, i) => {
    const t = now + i * 0.08;
    playOsc(freq, 'sine', t, t + 0.12, 0.4);
  });
}

/** 通关音：五音上行琶音 523→659→784→1047→1319Hz，间隔 100ms */
export function playWin() {
  const c = getCtx();
  const now = c.currentTime;
  const notes = [523, 659, 784, 1047, 1319];
  notes.forEach((freq, i) => {
    const t = now + i * 0.1;
    playOsc(freq, 'sine', t, t + 0.18, 0.5);
  });
}

/** 失败音：下行三音 400→300→200Hz，间隔 150ms */
export function playLose() {
  const c = getCtx();
  const now = c.currentTime;
  const notes = [400, 300, 200];
  notes.forEach((freq, i) => {
    const t = now + i * 0.15;
    playOsc(freq, 'sine', t, t + 0.2, 0.4);
  });
}
