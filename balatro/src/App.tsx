import React, { useCallback, useEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import type { Blind, Card, GamePhase, JokerDef } from './types';
import { buildDeck, dealCards, rankIndex, shuffleDeck } from './game/cards';
import { evaluateHand } from './game/handEval';
import { calculateScore } from './game/scoring';
import { findBestPlay } from './game/ai';
import { getRandomShopJokers } from './game/jokers';
import { useSettings } from './hooks/useSettings';
import {
  setVolume,
  playCardSelect,
  playPlayCards,
  playScoreTick,
  playJokerTrigger,
  playScoreExplode,
  playDeal,
  playDiscard,
  playBuyJoker,
  playWin,
  playLose,
} from './game/audio';
import { Sidebar } from './components/Sidebar';
import { JokerArea } from './components/JokerArea';
import { PlayArea } from './components/PlayArea';
import { HandArea } from './components/HandArea';
import { ShopOverlay } from './components/ShopOverlay';
import { EndOverlay } from './components/EndOverlay';
import { SettingsModal } from './components/SettingsModal';
import './index.css';

const BLINDS: Blind[] = [
  { name: '小盲注', target: 300, icon: '🔵' },
  { name: '中盲注', target: 500, icon: '🟡' },
  { name: '大盲注', target: 800, icon: '🔴' },
];

const HAND_SIZE = 8;
const MAX_HANDS = 4;
const MAX_DISCARDS = 3;
const MAX_JOKERS = 5;

interface GameState {
  phase: GamePhase;
  deck: Card[];
  hand: Card[];
  playedCards: Card[];
  selectedIds: string[];
  handsLeft: number;
  discardsLeft: number;
  roundScore: number;
  currentBlindIndex: number;
  money: number;
  ownedJokers: JokerDef[];
  shopJokers: JokerDef[];
  soldJokerIds: string[];
  currentHandType: string;
  currentChips: number;
  currentMult: number;
  isAnimating: boolean;
}

function createInitialState(): GameState {
  const deck = shuffleDeck(buildDeck());
  const { dealt, remaining } = dealCards(deck, HAND_SIZE);
  return {
    phase: 'playing',
    deck: remaining,
    hand: dealt,
    playedCards: [],
    selectedIds: [],
    handsLeft: MAX_HANDS,
    discardsLeft: MAX_DISCARDS,
    roundScore: 0,
    currentBlindIndex: 0,
    money: 4,
    ownedJokers: [],
    shopJokers: [],
    soldJokerIds: [],
    currentHandType: '',
    currentChips: 0,
    currentMult: 0,
    isAnimating: false,
  };
}

export default function App() {
  const [state, setState] = useState<GameState>(createInitialState);
  const [showSettings, setShowSettings] = useState(false);
  const [isAiThinking, setIsAiThinking] = useState(false);
  const [scorePopup, setScorePopup] = useState<{ chips: number; mult: number; total: number } | null>(null);

  const { settings, updateSettings, getAnimMultiplier } = useSettings();

  // 同步 sfxVolume 到音效引擎（settings 变化时 + 初始化时）
  useEffect(() => {
    setVolume(settings.sfxVolume);
  }, [settings.sfxVolume]);

  // Refs for animation targets
  const cardRefs = useRef<(HTMLDivElement | null)[]>([]);
  const deckRef = useRef<HTMLDivElement | null>(null);
  const jokerRefs = useRef<(HTMLDivElement | null)[]>([]);

  // Stable ref to current state for async callbacks
  const stateRef = useRef(state);
  useEffect(() => {
    stateRef.current = state;
  }, [state]);

  // ---------------- fly text helper ----------------

  function spawnFlyText(text: string, color: string, fromEl: Element | null) {
    if (!fromEl) return;
    const rect = fromEl.getBoundingClientRect();
    const div = document.createElement('div');
    div.textContent = text;
    div.style.cssText = `
      position: fixed;
      left: ${rect.left + rect.width / 2}px;
      top: ${rect.top}px;
      transform: translate(-50%, 0);
      font-family: 'Press Start 2P', monospace;
      font-size: 14px;
      font-weight: 700;
      color: ${color};
      pointer-events: none;
      z-index: 999;
      text-shadow: 0 1px 4px rgba(0,0,0,.6);
      white-space: nowrap;
    `;
    document.body.appendChild(div);

    const mult = getAnimMultiplier();
    gsap.fromTo(div,
      { opacity: 1, y: 0, scale: 1 },
      {
        opacity: 0,
        y: -60,
        scale: 1.3,
        duration: 0.4 * mult,
        ease: 'power2.out',
        onComplete: () => div.remove(),
      }
    );
  }

  // ---------------- deal animation ----------------

  function animateDealCards(
    newCards: Card[],
    targetRefs: (HTMLDivElement | null)[],
    startIndex: number
  ): Promise<void> {
    return new Promise(resolve => {
      const mult = getAnimMultiplier();
      const deckEl = deckRef.current;

      let completed = 0;
      const total = newCards.length;
      if (total === 0) { resolve(); return; }

      newCards.forEach((_, idx) => {
        const targetEl = targetRefs[startIndex + idx];
        if (!targetEl || !deckEl) {
          completed++;
          if (completed === total) resolve();
          return;
        }

        const deckRect = deckEl.getBoundingClientRect();
        const targetRect = targetEl.getBoundingClientRect();

        const clone = document.createElement('div');
        clone.style.cssText = `
          position: fixed;
          left: ${deckRect.left}px;
          top: ${deckRect.top}px;
          width: ${targetRect.width}px;
          height: ${targetRect.height}px;
          border-radius: 10px;
          background: linear-gradient(135deg, #3a1f6e, #1e0f48);
          border: 2px solid rgba(100,60,180,.6);
          pointer-events: none;
          z-index: 500;
          box-shadow: 0 4px 16px rgba(0,0,0,.5);
        `;
        document.body.appendChild(clone);

        const delay = idx * 0.06 * mult;
        const dur = 0.4 * mult;

        // 错峰播放发牌音，与飞入动画同步
        setTimeout(() => playDeal(), delay * 1000);

        gsap.fromTo(clone,
          { x: 0, y: 0, opacity: 0.8, scale: 0.85 },
          {
            delay,
            duration: dur,
            x: targetRect.left - deckRect.left + (targetRect.width - deckRect.width) / 2,
            y: targetRect.top - deckRect.top + (targetRect.height - deckRect.height) / 2,
            scale: 1,
            opacity: 0,
            ease: 'power2.out',
            onComplete: () => {
              clone.remove();
              completed++;
              if (completed === total) resolve();
            },
          }
        );
      });
    });
  }

  // Deal initial cards on mount
  useEffect(() => {
    const timer = setTimeout(() => {
      animateDealCards(state.hand, cardRefs.current, 0);
    }, 150);
    return () => clearTimeout(timer);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // ---------------- toggle card selection ----------------

  function toggleSelect(cardId: string) {
    setState(prev => {
      if (prev.isAnimating) return prev;
      const alreadySelected = prev.selectedIds.includes(cardId);
      if (!alreadySelected && prev.selectedIds.length >= 5) return prev;
      playCardSelect();
      return {
        ...prev,
        selectedIds: alreadySelected
          ? prev.selectedIds.filter(id => id !== cardId)
          : [...prev.selectedIds, cardId],
      };
    });
  }

  // ---------------- play hand ----------------

  async function doPlay(currentState: GameState) {
    if (currentState.isAnimating || currentState.selectedIds.length === 0) return;
    playPlayCards();

    const playedCards = currentState.hand.filter(c => currentState.selectedIds.includes(c.id));
    const remainingHand = currentState.hand.filter(c => !currentState.selectedIds.includes(c.id));

    const handResult = evaluateHand(playedCards);
    calculateScore(handResult, playedCards, currentState.ownedJokers);

    const animMult = getAnimMultiplier();

    setState(prev => ({ ...prev, isAnimating: true }));

    // Step 1: Clone selected cards and fly them to play area
    const playAreaEl = document.getElementById('play-area-center');
    const clones: HTMLDivElement[] = [];

    if (playAreaEl) {
      const playRect = playAreaEl.getBoundingClientRect();
      const cardWidth = 100;
      const gap = 10;
      const totalWidth = playedCards.length * cardWidth + (playedCards.length - 1) * gap;
      const startX = playRect.left + playRect.width / 2 - totalWidth / 2;

      playedCards.forEach((card, idx) => {
        const handIdx = currentState.hand.findIndex(c => c.id === card.id);
        const cardEl = cardRefs.current[handIdx];
        if (!cardEl) return;

        const cardRect = cardEl.getBoundingClientRect();
        cardEl.style.visibility = 'hidden';

        const suitColor = (card.suit === '♥' || card.suit === '♦') ? '#e05555' : '#1a1a2e';

        const clone = document.createElement('div');
        clone.style.cssText = `
          position: fixed;
          left: ${cardRect.left}px;
          top: ${cardRect.top}px;
          width: ${cardRect.width}px;
          height: ${cardRect.height}px;
          border-radius: 10px;
          background: linear-gradient(145deg, #fff8e1, #f7e9c4);
          border: 2px solid #3a2a10;
          pointer-events: none;
          z-index: 400;
          box-shadow: 0 4px 16px rgba(0,0,0,.5);
          display: flex;
          align-items: center;
          justify-content: center;
          font-size: 36px;
          color: ${suitColor};
        `;
        clone.textContent = card.suit;
        document.body.appendChild(clone);
        clones.push(clone);

        const targetX = startX + idx * (cardWidth + gap);
        const targetY = playRect.top + playRect.height / 2 - 72;

        gsap.to(clone, {
          duration: 0.35 * animMult,
          left: targetX,
          top: targetY,
          ease: 'power2.inOut',
        });
      });
    }

    await new Promise(r => setTimeout(r, 350 * animMult));

    // Step 2: Show hand type + base values
    setState(prev => ({
      ...prev,
      currentHandType: handResult.type,
      currentChips: handResult.baseChips,
      currentMult: handResult.baseMult,
      playedCards,
    }));

    await new Promise(r => setTimeout(r, 200 * animMult));

    // Step 3: Highlight each card, fly chip text
    const chipsEl = document.getElementById('sidebar-chips');
    let runningChips = handResult.baseChips;

    for (let i = 0; i < playedCards.length; i++) {
      const card = playedCards[i];
      const clone = clones[i];
      if (clone) {
        gsap.to(clone, {
          duration: 0.1 * animMult,
          y: -18,
          boxShadow: '0 0 16px rgba(77,214,255,.8)',
          ease: 'power1.out',
        });
        runningChips += card.value;
        playScoreTick(i);
        spawnFlyText(`+${card.value}`, '#4dd6ff', chipsEl);
        setState(prev => ({ ...prev, currentChips: runningChips }));
      }
      await new Promise(r => setTimeout(r, 150 * animMult));
    }

    // Step 4: Joker effects
    const multEl = document.getElementById('sidebar-mult');
    let finalChips = runningChips;
    let finalMult = handResult.baseMult;

    for (let ji = 0; ji < currentState.ownedJokers.length; ji++) {
      const joker = currentState.ownedJokers[ji];
      const beforeChips = finalChips;
      const beforeMult = finalMult;
      const after = joker.effect(finalChips, finalMult, playedCards, handResult.type);

      if (after.chips !== beforeChips || after.mult !== beforeMult) {
        const jokerEl = jokerRefs.current[ji];
        if (jokerEl) {
          playJokerTrigger();
          gsap.timeline()
            .to(jokerEl, {
              y: -18,
              scale: 1.15,
              boxShadow: '0 0 16px rgba(255,200,87,.8)',
              duration: 0.2 * animMult,
            })
            .to(jokerEl, {
              y: 0,
              scale: 1,
              boxShadow: 'none',
              duration: 0.6 * animMult,
              ease: 'power2.out',
            });

          if (after.mult !== beforeMult) {
            const diff = after.mult - beforeMult;
            const text = diff > 0 ? `+${diff} 倍率` : `×${(after.mult / beforeMult).toFixed(1)}`;
            spawnFlyText(text, '#ff8844', multEl);
          }
          if (after.chips !== beforeChips) {
            spawnFlyText(`+${after.chips - beforeChips}`, '#4dd6ff', chipsEl);
          }
        }
        finalChips = after.chips;
        finalMult = after.mult;
        setState(prev => ({ ...prev, currentChips: finalChips, currentMult: finalMult }));
        await new Promise(r => setTimeout(r, 300 * animMult));
      }
    }

    // Step 5: Score popup (+180ms)
    await new Promise(r => setTimeout(r, 180 * animMult));
    const total = finalChips * finalMult;
    playScoreExplode();
    setScorePopup({ chips: finalChips, mult: finalMult, total });

    // Step 6: Animate score counter
    const newRoundScore = currentState.roundScore + total;
    const scoreEl = document.getElementById('sidebar-score');
    if (scoreEl) {
      const startVal = currentState.roundScore;
      const endVal = newRoundScore;
      const dur = 600 * animMult;
      const startTime = performance.now();

      function animateScore(time: number) {
        const elapsed = time - startTime;
        const progress = Math.min(elapsed / dur, 1);
        const eased = 1 - Math.pow(1 - progress, 3);
        const current = Math.round(startVal + (endVal - startVal) * eased);
        if (scoreEl) scoreEl.textContent = current.toLocaleString();
        if (progress < 1) requestAnimationFrame(animateScore);
      }
      requestAnimationFrame(animateScore);
    }

    await new Promise(r => setTimeout(r, 800 * animMult));
    setScorePopup(null);

    // Step 7: Clean up + deal new cards
    clones.forEach(c => c.remove());
    playedCards.forEach(card => {
      const handIdx = currentState.hand.findIndex(c => c.id === card.id);
      const el = cardRefs.current[handIdx];
      if (el) el.style.visibility = 'visible';
    });

    await new Promise(r => setTimeout(r, 310 * animMult));

    // Determine next state
    const cardsNeeded = playedCards.length;
    const { dealt: newCards, remaining: newDeck } = dealCards(currentState.deck, cardsNeeded);
    const newHand = [...remainingHand, ...newCards];
    const newHandsLeft = currentState.handsLeft - 1;

    let newPhase: GamePhase = 'playing';
    let newMoney = currentState.money;
    let newShopJokers: JokerDef[] = [];

    if (newRoundScore >= BLINDS[currentState.currentBlindIndex].target) {
      const reward = 5 + newHandsLeft;
      newMoney = currentState.money + reward;
      if (currentState.currentBlindIndex >= BLINDS.length - 1) {
        newPhase = 'won';
        playWin();
      } else {
        newPhase = 'shop';
        newShopJokers = getRandomShopJokers(currentState.ownedJokers);
      }
    } else if (newHandsLeft <= 0) {
      newPhase = 'lost';
      playLose();
    }

    setState(prev => ({
      ...prev,
      phase: newPhase,
      deck: newDeck,
      hand: newHand,
      playedCards: [],
      selectedIds: [],
      handsLeft: newHandsLeft,
      roundScore: newRoundScore,
      money: newMoney,
      currentHandType: '',
      currentChips: 0,
      currentMult: 0,
      isAnimating: false,
      shopJokers: newShopJokers,
      soldJokerIds: [],
    }));

    // Animate new cards flying in
    if (newPhase === 'playing') {
      setTimeout(() => {
        animateDealCards(newCards, cardRefs.current, remainingHand.length);
      }, 120);
    }
  }

  const handlePlay = useCallback(() => {
    doPlay(stateRef.current);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // ---------------- discard ----------------

  async function handleDiscard() {
    const currentState = stateRef.current;
    if (currentState.isAnimating || currentState.selectedIds.length === 0 || currentState.discardsLeft <= 0) return;
    playDiscard();

    const discardedCards = currentState.hand.filter(c => currentState.selectedIds.includes(c.id));
    const remainingHand = currentState.hand.filter(c => !currentState.selectedIds.includes(c.id));

    const animMult = getAnimMultiplier();
    setState(prev => ({ ...prev, isAnimating: true }));

    // Quick discard animation
    discardedCards.forEach(card => {
      const handIdx = currentState.hand.findIndex(c => c.id === card.id);
      const el = cardRefs.current[handIdx];
      if (el) {
        gsap.to(el, {
          y: 40,
          opacity: 0,
          duration: 0.2 * animMult,
          ease: 'power2.in',
        });
      }
    });

    await new Promise(r => setTimeout(r, 220 * animMult));

    // Restore opacity on all
    cardRefs.current.forEach(el => {
      if (el) gsap.set(el, { y: 0, opacity: 1 });
    });

    const { dealt: newCards, remaining: newDeck } = dealCards(currentState.deck, discardedCards.length);
    const newHand = [...remainingHand, ...newCards];

    setState(prev => ({
      ...prev,
      deck: newDeck,
      hand: newHand,
      selectedIds: [],
      discardsLeft: prev.discardsLeft - 1,
      isAnimating: false,
    }));

    setTimeout(() => {
      animateDealCards(newCards, cardRefs.current, remainingHand.length);
    }, 100);
  }

  // ---------------- sort ----------------

  function sortByRank() {
    setState(prev => ({
      ...prev,
      hand: [...prev.hand].sort((a, b) => rankIndex(a.rank) - rankIndex(b.rank)),
      selectedIds: [],
    }));
  }

  function sortBySuit() {
    const suitOrder: Record<string, number> = { '♠': 0, '♥': 1, '♦': 2, '♣': 3 };
    setState(prev => ({
      ...prev,
      hand: [...prev.hand].sort((a, b) => {
        const sd = suitOrder[a.suit] - suitOrder[b.suit];
        if (sd !== 0) return sd;
        return rankIndex(a.rank) - rankIndex(b.rank);
      }),
      selectedIds: [],
    }));
  }

  // ---------------- AI play ----------------

  async function handleAiPlay() {
    const currentState = stateRef.current;
    if (currentState.isAnimating || isAiThinking) return;
    setIsAiThinking(true);

    await new Promise(r => setTimeout(r, 800));

    const result = findBestPlay(currentState.hand, currentState.ownedJokers);

    setState(prev => ({ ...prev, selectedIds: result.selectedIds }));
    setIsAiThinking(false);

    // Auto-play after brief pause
    await new Promise(r => setTimeout(r, 200));
    doPlay({ ...stateRef.current, selectedIds: result.selectedIds });
  }

  // ---------------- shop ----------------

  function handleBuyJoker(joker: JokerDef) {
    setState(prev => {
      if (prev.money < joker.price || prev.ownedJokers.length >= MAX_JOKERS) return prev;
      if (prev.soldJokerIds.includes(joker.id)) return prev;
      playBuyJoker();
      return {
        ...prev,
        money: prev.money - joker.price,
        ownedJokers: [...prev.ownedJokers, joker],
        soldJokerIds: [...prev.soldJokerIds, joker.id],
      };
    });
  }

  function handleShopSkip() {
    const nextBlindIndex = state.currentBlindIndex + 1;
    const newDeck = shuffleDeck(buildDeck());
    const { dealt, remaining } = dealCards(newDeck, HAND_SIZE);

    setState(prev => ({
      ...prev,
      phase: 'playing',
      currentBlindIndex: nextBlindIndex,
      deck: remaining,
      hand: dealt,
      playedCards: [],
      selectedIds: [],
      handsLeft: MAX_HANDS,
      discardsLeft: MAX_DISCARDS,
      roundScore: 0,
      currentHandType: '',
      currentChips: 0,
      currentMult: 0,
      shopJokers: [],
      soldJokerIds: [],
      isAnimating: false,
    }));

    setTimeout(() => {
      animateDealCards(dealt, cardRefs.current, 0);
    }, 200);
  }

  // ---------------- restart ----------------

  function handleRestart() {
    const newState = createInitialState();
    setState(newState);
    setTimeout(() => {
      animateDealCards(newState.hand, cardRefs.current, 0);
    }, 200);
  }

  // ---------------- derived state ----------------
  const currentBlind = BLINDS[Math.min(state.currentBlindIndex, BLINDS.length - 1)];

  const handResult = state.currentHandType
    ? {
        type: state.currentHandType as never,
        baseChips: state.currentChips,
        baseMult: state.currentMult,
      }
    : null;

  const rewardMoney = 5 + state.handsLeft;
  const isShop = state.phase === 'shop';
  const isEnd = state.phase === 'won' || state.phase === 'lost';

  return (
    <div style={{
      width: '100%',
      height: '100vh',
      overflow: 'hidden',
      display: 'flex',
      background: `
        radial-gradient(ellipse 80% 60% at 50% 40%, rgba(45,64,128,.6), transparent 70%),
        radial-gradient(ellipse 120% 80% at 30% 70%, rgba(74,107,255,.15), transparent 60%),
        repeating-linear-gradient(45deg, rgba(255,255,255,.012) 0 2px, transparent 2px 4px),
        linear-gradient(135deg, #0a1438 0%, #1a2858 50%, #0a1438 100%)
      `,
    }}>
      {/* Settings button - fixed top-right */}
      <button
        className="px-btn btn-settings"
        onClick={() => setShowSettings(true)}
        style={{ position: 'fixed', top: 16, right: 16, zIndex: 100 }}
      >
        ⚙️
      </button>

      {/* Left Sidebar */}
      <Sidebar
        blind={currentBlind}
        roundScore={state.roundScore}
        handsLeft={state.handsLeft}
        discardsLeft={state.discardsLeft}
        money={state.money}
        currentBlindIndex={state.currentBlindIndex}
        handResult={handResult}
        currentChips={state.currentChips}
        currentMult={state.currentMult}
        onRestart={handleRestart}
      />

      {/* Right main area */}
      <div style={{
        flex: 1,
        display: 'grid',
        gridTemplateRows: '230px 1fr 280px',
        minWidth: 0,
        position: 'relative',
      }}>
        {/* Joker Area */}
        <JokerArea jokers={state.ownedJokers} jokerRefs={jokerRefs} />

        {/* Play Area + Hand Area OR Shop */}
        {isShop ? (
          <div style={{ position: 'relative', gridRow: '2 / 4', overflow: 'hidden' }}>
            <ShopOverlay
              shopJokers={state.shopJokers}
              money={state.money}
              ownedJokersCount={state.ownedJokers.length}
              rewardMoney={rewardMoney}
              onBuy={handleBuyJoker}
              onSkip={handleShopSkip}
              soldJokerIds={state.soldJokerIds}
            />
          </div>
        ) : (
          <>
            {/* Play Area */}
            <div id="play-area-center" style={{ position: 'relative', display: 'flex', flexDirection: 'column', overflow: 'hidden' }}>
              <PlayArea
                playedCards={state.playedCards}
                handTypeName={state.currentHandType}
                deckCount={state.deck.length}
                deckRef={deckRef as React.RefObject<HTMLDivElement>}
              />
            </div>

            {/* Hand Area */}
            <HandArea
              hand={state.hand}
              selectedIds={state.selectedIds}
              discardsLeft={state.discardsLeft}
              isAnimating={state.isAnimating}
              isAiThinking={isAiThinking}
              onToggleSelect={toggleSelect}
              onPlay={handlePlay}
              onDiscard={handleDiscard}
              onSortByRank={sortByRank}
              onSortBySuit={sortBySuit}
              onAiPlay={handleAiPlay}
              cardRefs={cardRefs}
            />
          </>
        )}

        {/* Score popup */}
        {scorePopup && (
          <div style={{
            position: 'absolute',
            top: '50%',
            left: '50%',
            transform: 'translate(-50%, -50%)',
            zIndex: 300,
            textAlign: 'center',
            pointerEvents: 'none',
            background: 'rgba(5,8,24,.88)',
            borderRadius: 16,
            padding: '20px 32px',
            border: '2px solid rgba(74,107,255,.5)',
            boxShadow: '0 8px 40px rgba(0,0,0,.6)',
            animation: 'scorePopIn 0.4s cubic-bezier(.175,.885,.32,1.275) forwards',
          }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 12, justifyContent: 'center' }}>
              <span style={{ fontFamily: 'var(--font-pixel)', fontSize: 48, color: '#4dd6ff', lineHeight: 1 }}>
                {scorePopup.chips}
              </span>
              <span style={{ fontFamily: 'var(--font-pixel)', fontSize: 36, color: 'var(--muted)', lineHeight: 1 }}>×</span>
              <span style={{ fontFamily: 'var(--font-pixel)', fontSize: 48, color: '#ff8844', lineHeight: 1 }}>
                {scorePopup.mult}
              </span>
              <span style={{ fontFamily: 'var(--font-pixel)', fontSize: 36, color: 'var(--muted)', lineHeight: 1 }}>=</span>
              <span style={{ fontFamily: 'var(--font-pixel)', fontSize: 64, color: 'var(--gold)', lineHeight: 1 }}>
                {scorePopup.total}
              </span>
            </div>
          </div>
        )}

        {/* End overlay */}
        {isEnd && (
          <EndOverlay
            won={state.phase === 'won'}
            money={state.money}
            ownedJokers={state.ownedJokers}
            onRestart={handleRestart}
          />
        )}
      </div>

      {/* Settings modal */}
      {showSettings && (
        <SettingsModal
          settings={settings}
          onUpdate={updateSettings}
          onClose={() => setShowSettings(false)}
        />
      )}

      {/* Keyframes */}
      <style>{`
        @keyframes scorePopIn {
          0% { opacity: 0; transform: translate(-50%, -50%) scale(0.4); }
          60% { opacity: 1; transform: translate(-50%, -50%) scale(1.12); }
          100% { opacity: 1; transform: translate(-50%, -50%) scale(1); }
        }
      `}</style>
    </div>
  );
}
