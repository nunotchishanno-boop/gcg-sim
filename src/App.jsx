import React, { useState, useEffect, useRef } from 'react';
import { createRoot } from 'react-dom/client';
import { collection, doc, setDoc, getDoc, onSnapshot, updateDoc, deleteDoc } from 'firebase/firestore';
import { CARDS, PACKS, STARTER_DECKS, APP_ID, initFirebase, loadSaveData, persistSaveData, rollPack, rollBonusPackOne } from './data';
import CardArt from './CardArt';

const OWNER_PIN = '1991';
const OWNER_KEY = 'gcg_owner_mode_v1';
const CODE_SECRET = 'GCG1991SECRET';

const LINK_MAP = {
  amuro: ['rx78', 'nu'],
  heero: ['wing'],
  kira: ['strike', 'freedom', 'sfreedom'],
  setsuna: ['exia', 'oo'],
  mikazuki: ['barbatos'],
  banagher: ['unicorn'],
  char: ['char_zaku', 'sazabi'],
  pk_green: ['pk_bulbasaur'],
  pk_red: ['pk_charmander'],
  pk_blue: ['pk_squirtle'],
};

const EVO_ART_MAP = {
  フシギソウ: 'pk_ivysaur',
  フシギバナ: 'pk_venusaur',
  リザード: 'pk_charmeleon',
  リザードン: 'pk_charizard',
  カメール: 'pk_wartortle',
  カメックス: 'pk_blastoise',
  ライチュウ: 'pk_raichu',
  ゲンガー: 'pk_gengar',
  カイリキー: 'pk_machamp',
  フーディン: 'pk_alakazam',
  ヤドラン: 'pk_slowbro',
  ギャラドス: 'pk_gyarados',
  ハクリュー: 'pk_dragonair',
  カイリュー: 'pk_dragonite',
  シャワーズ: 'pk_vaporeon',
  ユンゲラー: 'pk_kadabra',
  ゴーリキー: 'pk_machoke',
  ゴースト: 'pk_haunter',
  ピジョン: 'pk_pidgeotto',
  ピジョット: 'pk_pidgeot',
  ラッタ: 'pk_raticate',
  トランセル: 'pk_metapod',
  バタフリー: 'pk_butterfree',
  ゴローン: 'pk_golem',
  ゴローニャ: 'pk_golem',
};

const hasEvolutionRemaining = (unit) =>
  !!(unit && unit.franchise === 'POKEMON' && unit.evo && (!unit.evolved1 || (unit.evo.next && !unit.evolved2)));

const isPilotLink = (pilotCard, unit) => {
  if (!pilotCard || !unit) return false;
  if (pilotCard.linkAllPokemon || pilotCard.id === 'pk_satoshi' || pilotCard.id === 'pk_satoshi_pikachu') {
    return unit.franchise === 'POKEMON';
  }
  const list = Array.isArray(pilotCard.linkUnits) && pilotCard.linkUnits.length > 0
    ? pilotCard.linkUnits
    : (LINK_MAP[pilotCard.id] || []);
  return list.includes(unit.id);
};

const getLinkSummary = (card) => {
  if (!card) return 'なし';
  if (card.type === 'PILOT') {
    if (card.linkAllPokemon || card.id === 'pk_satoshi' || card.id === 'pk_satoshi_pikachu') {
      return '全ポケモン（即行動）';
    }
    const ids = Array.isArray(card.linkUnits) && card.linkUnits.length > 0
      ? card.linkUnits
      : (LINK_MAP[card.id] || []);
    if (!ids.length) return 'なし';
    return ids.map((id) => CARDS[id]?.name || id).join(' / ');
  }
  if (card.type === 'UNIT') {
    const pilots = Object.values(CARDS).filter((c) => c.type === 'PILOT' && isPilotLink(c, card));
    return pilots.length ? pilots.map((p) => p.name).join(' / ') : 'なし';
  }
  return 'なし';
};

function useLongPressHandlers({ onLongPress, onClick, delay = 450 }) {
  const timerRef = useRef(null);
  const longPressedRef = useRef(false);
  const startPosRef = useRef({ x: 0, y: 0 });

  const clearTimer = () => {
    if (timerRef.current) {
      clearTimeout(timerRef.current);
      timerRef.current = null;
    }
  };

  useEffect(() => clearTimer, []);

  const start = (clientX, clientY) => {
    longPressedRef.current = false;
    startPosRef.current = { x: clientX, y: clientY };
    clearTimer();
    timerRef.current = setTimeout(() => {
      longPressedRef.current = true;
      onLongPress?.();
    }, delay);
  };

  const move = (clientX, clientY) => {
    if (!timerRef.current) return;
    if (Math.hypot(clientX - startPosRef.current.x, clientY - startPosRef.current.y) > 12) {
      clearTimer();
    }
  };

  const end = () => {
    clearTimer();
  };

  const handleClick = (e) => {
    if (longPressedRef.current) {
      e.preventDefault();
      e.stopPropagation();
      longPressedRef.current = false;
      return;
    }
    onClick?.(e);
  };

  return {
    onTouchStart: (e) => {
      const t = e.touches?.[0];
      if (t) start(t.clientX, t.clientY);
    },
    onTouchMove: (e) => {
      const t = e.touches?.[0];
      if (t) move(t.clientX, t.clientY);
    },
    onTouchEnd: end,
    onTouchCancel: end,
    onMouseDown: (e) => {
      if (e.button === 0) start(e.clientX, e.clientY);
    },
    onMouseMove: (e) => move(e.clientX, e.clientY),
    onMouseUp: end,
    onMouseLeave: end,
    onClick: handleClick,
    onContextMenu: (e) => {
      e.preventDefault();
      longPressedRef.current = true;
      onLongPress?.();
    },
  };
}

const calcHash = (str) => {
  let h = 0;
  for (let i = 0; i < str.length; i++) h = (h * 31 + str.charCodeAt(i)) % 1296;
  return h.toString(36).toUpperCase().padStart(2, '0');
};

const generateGiftCode = (amount) => {
  const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  const rand = Array.from({ length: 4 }, () => chars[Math.floor(Math.random() * chars.length)]).join('');
  const sig = calcHash(`${amount}-${rand}-${CODE_SECRET}`);
  return `GCG-${amount}-${rand}-${sig}`;
};

const generateBonusTicketCode = () => {
  const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  const rand = Array.from({ length: 4 }, () => chars[Math.floor(Math.random() * chars.length)]).join('');
  const sig = calcHash(`BONUS-${rand}-${CODE_SECRET}`);
  return `GCG-BONUS-${rand}-${sig}`;
};

const verifyGiftCode = (raw) => {
  const code = raw.trim().toUpperCase();
  const bonusMatch = code.match(/^GCG-BONUS-([A-Z0-9]{4})-([A-Z0-9]{2})$/);
  if (bonusMatch) {
    if (calcHash(`BONUS-${bonusMatch[1]}-${CODE_SECRET}`) !== bonusMatch[2]) return null;
    return { code, kind: 'BONUS', amount: 1 };
  }
  const m = code.match(/^GCG-(\d+)-([A-Z0-9]{4})-([A-Z0-9]{2})$/);
  if (!m) return null;
  const amount = parseInt(m[1], 10);
  if (amount <= 0 || amount > 50000) return null;
  if (calcHash(`${amount}-${m[2]}-${CODE_SECRET}`) !== m[3]) return null;
  return { code, kind: 'GP', amount };
};

const makeCode6 = () => {
  const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  return Array.from({ length: 6 }, () => chars[Math.floor(Math.random() * chars.length)]).join('');
};

const getWeaponType = (card) => {
  if (!card) return 'rifle';
  if (card.kw?.includes('先制') || card.effect === 'atkBuff2' || ['exia', 'deathscythe', 'epyon', 'destiny', 'barbatos', 'kowloon', 'pk_scyther'].includes(card.id)) return 'saber';
  if (card.rarity === 'C' || ['zaku2', 'gm', 'leo', 'dagger', 'heavyarms', 'guncannon'].includes(card.id)) return 'vulcan';
  return 'rifle';
};

const CUSTOM_CSS = `
@keyframes cardShake { 0%, 100% { transform: translate(0, 0); } 20% { transform: translate(-4px, 2px); } 40% { transform: translate(4px, -2px); } 60% { transform: translate(-3px, -2px); } 80% { transform: translate(3px, 2px); } }
@keyframes zoneShake { 0%, 100% { transform: translateX(0); } 25% { transform: translateX(-6px); } 50% { transform: translateX(6px); } 75% { transform: translateX(-4px); } }
@keyframes rainbowBorder { 0% { border-color: #f43f5e; box-shadow: 0 0 16px #f43f5e; } 25% { border-color: #f59e0b; box-shadow: 0 0 18px #f59e0b; } 50% { border-color: #10b981; box-shadow: 0 0 18px #10b981; } 75% { border-color: #38bdf8; box-shadow: 0 0 18px #38bdf8; } 100% { border-color: #a855f7; box-shadow: 0 0 16px #a855f7; } }
@keyframes lrSpawn { 0% { transform: scale(1.25); filter: brightness(2); } 100% { transform: scale(1); filter: brightness(1); } }
@keyframes beamPulse { 0% { opacity: 0; stroke-dashoffset: 240; } 25% { opacity: 1; stroke-dashoffset: 0; } 80% { opacity: 1; } 100% { opacity: 0; } }
@keyframes explosionBurst { 0% { transform: scale(0.25); opacity: 1; } 55% { transform: scale(1.25); opacity: 0.95; } 100% { transform: scale(1.65); opacity: 0; } }
@keyframes shieldPulse { 0% { transform: scale(0.75); opacity: 0; } 30% { transform: scale(1.06); opacity: 1; } 100% { transform: scale(1.2); opacity: 0; } }

/* 召喚・配備時の立体ホログラム投影 */
@keyframes summonBaseGlow { 0% { opacity: 0; transform: rotateX(68deg) scale(0.4); } 25% { opacity: 1; transform: rotateX(68deg) scale(1.1); } 80% { opacity: 0.9; transform: rotateX(68deg) scale(1); } 100% { opacity: 0; transform: rotateX(68deg) scale(1.3); } }
@keyframes summonFloatUp {
  0% { opacity: 0; transform: translateY(60px) scale(0.35) rotateX(45deg); filter: brightness(2.6) drop-shadow(0 0 24px rgba(56,189,248,1)); }
  28% { opacity: 1; transform: translateY(-28px) scale(1.22) rotateX(8deg); filter: brightness(1.35) drop-shadow(0 28px 34px rgba(56,189,248,0.85)); }
  68% { opacity: 1; transform: translateY(-18px) scale(1.14) rotateX(0deg); filter: brightness(1.1) drop-shadow(0 18px 28px rgba(56,189,248,0.7)); }
  100% { opacity: 0; transform: translateY(42px) scale(0.78) rotateX(35deg); filter: brightness(2); }
}

/* 戦闘カットイン：浮かび上がり / 勝敗別モーション */
@keyframes battleRiseLeft { 0% { opacity: 0; transform: translate(-40px, 60px) scale(0.65) rotateY(18deg); } 100% { opacity: 1; transform: translate(0, 0) scale(1) rotateY(0deg); } }
@keyframes battleRiseRight { 0% { opacity: 0; transform: translate(40px, 60px) scale(0.65) rotateY(-18deg); } 100% { opacity: 1; transform: translate(0, 0) scale(1) rotateY(0deg); } }

@keyframes atkLungeWin { 0% { transform: translateX(0); } 35% { transform: translateX(26px) scale(1.06); } 100% { transform: translateX(0) scale(1.03); } }
@keyframes atkLoseCharge { 0% { transform: translateX(0) rotate(0deg); opacity: 1; } 28% { transform: translateX(48px) scale(1.05); opacity: 1; } 55% { transform: translate(-18px, -12px) rotate(-14deg) scale(0.95); opacity: 1; } 100% { transform: translate(-420px, -120px) rotate(-52deg) scale(0.65); opacity: 0; } }
@keyframes defCounterStand { 0%, 25% { transform: translateX(0); } 40% { transform: translateX(-16px) scale(1.08); filter: brightness(1.3); } 100% { transform: translateX(0) scale(1.02); } }

@keyframes drawClashLeft { 0% { transform: translateX(0); opacity: 1; } 36% { transform: translateX(52px) scale(1.06); opacity: 1; } 55% { transform: translateX(34px) rotate(-8deg); opacity: 0.9; filter: brightness(1.8); } 100% { transform: translateX(10px) scale(0.9); opacity: 0; } }
@keyframes drawClashRight { 0% { transform: translateX(0); opacity: 1; } 36% { transform: translateX(-52px) scale(1.06); opacity: 1; } 55% { transform: translateX(-34px) rotate(8deg); opacity: 0.9; filter: brightness(1.8); } 100% { transform: translateX(-10px) scale(0.9); opacity: 0; } }

@keyframes defBurnFade { 0%, 32% { opacity: 1; filter: brightness(1); } 48% { opacity: 1; filter: contrast(1.4) brightness(0.75); } 100% { opacity: 0; transform: scale(0.92); filter: grayscale(0.8) brightness(0.35); } }
@keyframes holePop { 0% { opacity: 0; transform: scale(0.15); } 15% { opacity: 1; transform: scale(1.18); } 100% { opacity: 1; transform: scale(1); } }
@keyframes saberSlashAnim { 0% { opacity: 0; transform: translate(-60%, -60%) rotate(-45deg) scaleX(0.2); } 35% { opacity: 1; transform: translate(0, 0) rotate(-45deg) scaleX(1.35); } 100% { opacity: 0; transform: translate(60%, 60%) rotate(-45deg) scaleX(0.6); } }
@keyframes kesaSplitTop { 0%, 34% { transform: translate(0, 0); opacity: 1; } 100% { transform: translate(-22px, -24px) rotate(-6deg); opacity: 0; } }
@keyframes kesaSplitBottom { 0%, 34% { transform: translate(0, 0); opacity: 1; } 100% { transform: translate(22px, 24px) rotate(6deg); opacity: 0; } }
@keyframes vulcanHolePop { 0% { opacity: 0; transform: scale(0); } 40% { opacity: 1; transform: scale(1.25); } 100% { opacity: 1; transform: scale(1); } }

.battle-perspective { perspective: 920px; }
.battle-field-tilt {
  transform: rotateX(12deg); transform-style: preserve-3d;
  background: radial-gradient(circle at 50% 50%, rgba(56,189,248,0.14), rgba(2,6,23,0.96) 72%), repeating-linear-gradient(90deg, rgba(148,163,184,0.08) 0 1px, transparent 1px 44px), repeating-linear-gradient(0deg, rgba(148,163,184,0.08) 0 1px, transparent 1px 44px);
}
.anim-card-hit { animation: cardShake 0.35s ease-in-out; box-shadow: 0 0 18px rgba(239,68,68,0.95) !important; border-color: #ef4444 !important; }
.anim-zone-hit { animation: zoneShake 0.35s ease-in-out; }
.glow-silver { border-color: #e2e8f0 !important; box-shadow: 0 0 14px rgba(226,232,240,0.75); }
.glow-gold { border-color: #fbbf24 !important; box-shadow: 0 0 18px rgba(251,191,36,0.85); }
.glow-rainbow { animation: rainbowBorder 2s linear infinite; }
.anim-lr-spawn { animation: lrSpawn 0.7s ease-out, rainbowBorder 1.5s linear infinite; }
.card-tapped { transform: rotate(90deg) scale(0.82); opacity: 0.65; transition: transform 0.25s ease, opacity 0.25s ease; }
.card-untapped { transform: rotate(0deg) scale(1); transition: transform 0.25s ease, opacity 0.25s ease; }
.anim-beam { stroke-dasharray: 240; animation: beamPulse 0.65s ease-out forwards; }
.anim-explosion { animation: explosionBurst 0.75s ease-out forwards; }
.anim-shield { animation: shieldPulse 0.85s ease-out forwards; }
.flip-wrap { perspective: 900px; }
.flip-inner { position: relative; width: 100%; height: 100%; transition: transform 0.55s cubic-bezier(0.4,0,0.2,1); transform-style: preserve-3d; }
.flip-inner.flipped { transform: rotateY(180deg); }
.flip-face { position: absolute; inset: 0; backface-visibility: hidden; -webkit-backface-visibility: hidden; }
.flip-back { transform: rotateY(180deg); }

.anim-summon-base { animation: summonBaseGlow 1.25s ease-out forwards; }
.anim-summon-float { animation: summonFloatUp 1.25s cubic-bezier(0.22,1,0.36,1) forwards; }
.anim-battle-rise-l { animation: battleRiseLeft 0.35s ease-out forwards; }
.anim-battle-rise-r { animation: battleRiseRight 0.35s ease-out forwards; }
.anim-atk-win { animation: atkLungeWin 0.85s 0.32s ease-out forwards; }
.anim-atk-lose { animation: atkLoseCharge 1.05s 0.32s cubic-bezier(0.22,0.8,0.36,1) forwards; }
.anim-def-counter { animation: defCounterStand 0.9s 0.32s ease-out forwards; }
.anim-draw-l { animation: drawClashLeft 1.1s 0.32s ease-in-out forwards; }
.anim-draw-r { animation: drawClashRight 1.1s 0.32s ease-in-out forwards; }
.anim-def-burn { animation: defBurnFade 1.1s 0.32s ease-out forwards; }
.anim-hole-pop { animation: holePop 0.25s 0.58s ease-out forwards; opacity: 0; }
.anim-saber-slash { animation: saberSlashAnim 0.42s 0.48s ease-out forwards; opacity: 0; }
.anim-kesa-top { clip-path: polygon(0 0, 100% 0, 100% 34%, 0 76%); animation: kesaSplitTop 0.95s 0.46s ease-out forwards; }
.anim-kesa-bottom { clip-path: polygon(0 76%, 100% 34%, 100% 100%, 0 100%); animation: kesaSplitBottom 0.95s 0.46s ease-out forwards; }
.anim-vulcan-hole { animation: vulcanHolePop 0.16s ease-out forwards; opacity: 0; }
`;

let audioCtx = null;
let bgmTimer = null;
let bgmStep = 0;

const getCtx = () => {
  if (!audioCtx && typeof window !== 'undefined') {
    const AC = window.AudioContext || window.webkitAudioContext;
    if (AC) audioCtx = new AC();
  }
  if (audioCtx && audioCtx.state === 'suspended') audioCtx.resume();
  return audioCtx;
};

const startBGM = () => {
  if (bgmTimer) return;
  const bassNotes = [110, 110, 130.8, 146.8, 110, 110, 164.8, 146.8];
  const leadNotes = [440, 0, 523.2, 587.3, 659.2, 0, 587.3, 523.2];
  bgmTimer = setInterval(() => {
    try {
      const ctx = getCtx();
      if (!ctx || ctx.state !== 'running') return;
      const now = ctx.currentTime;
      const bOsc = ctx.createOscillator(); const bGain = ctx.createGain();
      bOsc.type = 'triangle'; bOsc.frequency.setValueAtTime(bassNotes[bgmStep % bassNotes.length], now);
      bGain.gain.setValueAtTime(0.045, now); bGain.gain.exponentialRampToValueAtTime(0.001, now + 0.22);
      bOsc.connect(bGain); bGain.connect(ctx.destination);
      bOsc.start(now); bOsc.stop(now + 0.24);
      const lFreq = leadNotes[bgmStep % leadNotes.length];
      if (lFreq > 0) {
        const lOsc = ctx.createOscillator(); const lGain = ctx.createGain();
        lOsc.type = 'sine'; lOsc.frequency.setValueAtTime(lFreq, now);
        lGain.gain.setValueAtTime(0.03, now); lGain.gain.exponentialRampToValueAtTime(0.001, now + 0.2);
        lOsc.connect(lGain); lGain.connect(ctx.destination);
        lOsc.start(now); lOsc.stop(now + 0.22);
      }
      bgmStep++;
    } catch {}
  }, 260);
};
const stopBGM = () => { if (bgmTimer) { clearInterval(bgmTimer); bgmTimer = null; } };

const playSE = (type) => {
  try {
    const ctx = getCtx(); if (!ctx) return;
    const now = ctx.currentTime; const osc = ctx.createOscillator(); const gain = ctx.createGain();
    osc.connect(gain); gain.connect(ctx.destination);
    if (type === 'saber') { osc.type = 'sawtooth'; osc.frequency.setValueAtTime(1600, now); osc.frequency.exponentialRampToValueAtTime(220, now + 0.19); gain.gain.setValueAtTime(0.16, now); gain.gain.exponentialRampToValueAtTime(0.001, now + 0.21); osc.start(now); osc.stop(now + 0.22); }
    else if (type === 'vulcan') { osc.type = 'square'; osc.frequency.setValueAtTime(560, now); osc.frequency.exponentialRampToValueAtTime(180, now + 0.08); gain.gain.setValueAtTime(0.11, now); gain.gain.exponentialRampToValueAtTime(0.001, now + 0.09); osc.start(now); osc.stop(now + 0.1); }
    else if (type === 'beam') { osc.type = 'sawtooth'; osc.frequency.setValueAtTime(1250, now); osc.frequency.exponentialRampToValueAtTime(140, now + 0.22); gain.gain.setValueAtTime(0.16, now); gain.gain.exponentialRampToValueAtTime(0.001, now + 0.24); osc.start(now); osc.stop(now + 0.25); }
    else if (type === 'boom') { osc.type = 'square'; osc.frequency.setValueAtTime(150, now); osc.frequency.exponentialRampToValueAtTime(35, now + 0.34); gain.gain.setValueAtTime(0.22, now); gain.gain.exponentialRampToValueAtTime(0.001, now + 0.36); osc.start(now); osc.stop(now + 0.37); }
    else if (type === 'rare') { osc.type = 'triangle'; [523, 659, 784, 1046, 1318].forEach((f, i) => osc.frequency.setValueAtTime(f, now + i * 0.07)); gain.gain.setValueAtTime(0.18, now); gain.gain.exponentialRampToValueAtTime(0.001, now + 0.52); osc.start(now); osc.stop(now + 0.54); }
    else if (type === 'flip') { osc.type = 'sine'; osc.frequency.setValueAtTime(320, now); osc.frequency.exponentialRampToValueAtTime(640, now + 0.09); gain.gain.setValueAtTime(0.11, now); gain.gain.exponentialRampToValueAtTime(0.001, now + 0.1); osc.start(now); osc.stop(now + 0.11); }
    else if (type === 'block') { osc.type = 'triangle'; osc.frequency.setValueAtTime(280, now); osc.frequency.exponentialRampToValueAtTime(600, now + 0.15); gain.gain.setValueAtTime(0.18, now); gain.gain.exponentialRampToValueAtTime(0.001, now + 0.17); osc.start(now); osc.stop(now + 0.18); }
    else { osc.type = 'sine'; osc.frequency.setValueAtTime(480, now); osc.frequency.exponentialRampToValueAtTime(860, now + 0.09); gain.gain.setValueAtTime(0.1, now); gain.gain.exponentialRampToValueAtTime(0.001, now + 0.11); osc.start(now); osc.stop(now + 0.12); }
  } catch {}
};

const speak = (text, enabled = true) => {
  if (!enabled) return;
  try {
    if (!window.speechSynthesis) return;
    window.speechSynthesis.cancel();
    const u = new SpeechSynthesisUtterance(text); u.lang = 'ja-JP'; u.rate = 1.15;
    window.speechSynthesis.speak(u);
  } catch {}
};

const shuffle = (arr) => [...arr].sort(() => Math.random() - 0.5);
const makePlayer = (deckIds) => {
  const deck = shuffle(deckIds).map((id, idx) => ({
    uid: `${id}_${idx}_${Math.random().toString(36).slice(2, 6)}`,
    ...(CARDS[id] || CARDS.gm),
  }));
  return { deck: deck.slice(11), hand: deck.slice(0, 5), shields: 6, base: null, maxRes: 1, res: 1, lv: 1, field: [] };
};

const rarityGlowClass = (r) => {
  if (r === 'LR') return 'glow-rainbow border-2';
  if (r === 'SR') return 'glow-gold border-2';
  if (r === 'R') return 'glow-silver border-2';
  return 'border border-slate-700';
};

const initSaveWithProfile = () => {
  const base = loadSaveData();
  let changed = false;
  if (!base.playerId) { base.playerId = makeCode6(); changed = true; }
  if (!base.playerName) { base.playerName = 'パイロット'; changed = true; }
  if (!Array.isArray(base.friends)) { base.friends = []; changed = true; }
  if (typeof base.bonusTickets !== 'number') { base.bonusTickets = 0; changed = true; }
  if (changed) persistSaveData(base);
  return base;
};

// 召喚時の立体ホログラム投影オーバーレイ
function SummonProjectionOverlay({ card }) {
  if (!card) return null;
  const imgId = card.artId || card.id;
  const isLR = card.rarity === 'LR';
  return (
    <div className="fixed inset-0 z-50 pointer-events-none flex items-center justify-center bg-slate-950/35">
      <div className="relative flex flex-col items-center justify-center" style={{ perspective: '900px' }}>
        <div
          className={`w-44 h-44 rounded-full border-2 anim-summon-base ${
            isLR ? 'border-amber-300 bg-gradient-to-tr from-rose-500/35 via-sky-400/35 to-amber-300/35 shadow-[0_0_48px_rgba(251,191,36,0.8)]'
                 : 'border-sky-400 bg-sky-500/25 shadow-[0_0_40px_rgba(56,189,248,0.85)]'
          }`}
        />
        <div className="absolute flex flex-col items-center anim-summon-float">
          <div className={`w-40 h-52 rounded-2xl overflow-hidden border-2 bg-slate-950/90 shadow-2xl ${isLR ? 'glow-rainbow' : 'border-sky-300'}`}>
            <CardArt id={imgId} art={card.art} color={card.color} />
          </div>
          <div className="mt-2 px-3 py-1 rounded-full bg-slate-950/90 border border-sky-400/70 text-[11px] font-black tracking-wider text-sky-200 shadow-lg">
            {isLR ? '★ LEGEND SUMMON ★' : 'DEPLOYING'} {card.name}
          </div>
        </div>
      </div>
    </div>
  );
}

// 戦闘カットイン・オーバーレイ（勝ち：ライフル焦げ穴 / サーベル袈裟斬り / バルカン連穴、相打ち、負け：吹き飛ばし）
function BattleCutinOverlay({ fx }) {
  if (!fx) return null;
  const { attacker, defender, weapon, outcome } = fx;
  const atkImg = attacker.artId || attacker.id;
  const defImg = defender.artId || defender.id;
  const vulcanHoles = [
    { top: '26%', left: '34%', delay: '0.46s' },
    { top: '38%', left: '62%', delay: '0.56s' },
    { top: '52%', left: '42%', delay: '0.66s' },
    { top: '64%', left: '58%', delay: '0.76s' },
    { top: '44%', left: '28%', delay: '0.86s' },
  ];

  const badgeText =
    outcome === 'WIN'
      ? weapon === 'saber'
        ? '⚔️ 袈裟斬り撃破！'
        : weapon === 'vulcan'
        ? '🔫 バルカン連射撃破！'
        : '🎯 ビーム貫通撃破！'
      : outcome === 'DRAW'
      ? '💥 相打ち！'
      : '↩ 反撃で吹き飛ばされた！';

  return (
    <div className="fixed inset-0 z-50 pointer-events-none flex flex-col items-center justify-center bg-slate-950/75 backdrop-blur-[2px] p-4 overflow-hidden">
      <div className="mb-4 px-4 py-1.5 rounded-full bg-slate-900/95 border border-amber-400/80 text-xs font-black tracking-widest text-amber-300 shadow-lg">
        {badgeText}
      </div>

      <div className="flex items-center justify-center gap-6 w-full max-w-sm" style={{ perspective: '1000px' }}>
        {/* 攻撃側カード */}
        <div className="anim-battle-rise-l">
          <div
            className={`w-36 h-48 rounded-2xl border-2 border-sky-400 bg-slate-900 overflow-hidden shadow-[0_0_24px_rgba(56,189,248,0.5)] relative ${
              outcome === 'WIN' ? 'anim-atk-win' : outcome === 'DRAW' ? 'anim-draw-l' : 'anim-atk-lose'
            }`}
          >
            <div className="h-32 w-full bg-slate-950">
              <CardArt id={atkImg} art={attacker.art} color={attacker.color} />
            </div>
            <div className="p-2 text-center bg-slate-950/90">
              <div className="text-[10px] font-black truncate text-sky-200">{attacker.name}</div>
              <div className="text-[11px] font-black text-amber-300">AP {attacker.curAp} / HP {attacker.curHp}</div>
            </div>
          </div>
        </div>

        {/* 防御側カード */}
        <div className="anim-battle-rise-r">
          <div
            className={`w-36 h-48 relative ${
              outcome === 'LOSE' ? 'anim-def-counter' : outcome === 'DRAW' ? 'anim-draw-r' : ''
            }`}
          >
            {outcome === 'WIN' && weapon === 'saber' ? (
              <>
                <div className="absolute inset-0 rounded-2xl border-2 border-rose-400 bg-slate-900 overflow-hidden shadow-[0_0_24px_rgba(244,63,94,0.45)] anim-kesa-top">
                  <div className="h-32 w-full bg-slate-950"><CardArt id={defImg} art={defender.art} color={defender.color} /></div>
                  <div className="p-2 text-center bg-slate-950/90">
                    <div className="text-[10px] font-black truncate text-rose-200">{defender.name}</div>
                    <div className="text-[11px] font-black text-rose-300">AP {defender.curAp} / HP {defender.curHp}</div>
                  </div>
                </div>
                <div className="absolute inset-0 rounded-2xl border-2 border-rose-400 bg-slate-900 overflow-hidden shadow-[0_0_24px_rgba(244,63,94,0.45)] anim-kesa-bottom">
                  <div className="h-32 w-full bg-slate-950"><CardArt id={defImg} art={defender.art} color={defender.color} /></div>
                  <div className="p-2 text-center bg-slate-950/90">
                    <div className="text-[10px] font-black truncate text-rose-200">{defender.name}</div>
                    <div className="text-[11px] font-black text-rose-300">AP {defender.curAp} / HP {defender.curHp}</div>
                  </div>
                </div>
                <div className="absolute inset-x-[-28px] top-1/2 h-2.5 bg-gradient-to-r from-transparent via-rose-400 to-white shadow-[0_0_20px_rgba(244,63,94,1)] anim-saber-slash" />
              </>
            ) : (
              <div
                className={`w-full h-full rounded-2xl border-2 border-rose-400 bg-slate-900 overflow-hidden shadow-[0_0_24px_rgba(244,63,94,0.45)] relative ${
                  outcome === 'WIN' ? 'anim-def-burn' : ''
                }`}
              >
                <div className="h-32 w-full bg-slate-950">
                  <CardArt id={defImg} art={defender.art} color={defender.color} />
                </div>
                <div className="p-2 text-center bg-slate-950/90">
                  <div className="text-[10px] font-black truncate text-rose-200">{defender.name}</div>
                  <div className="text-[11px] font-black text-rose-300">AP {defender.curAp} / HP {defender.curHp}</div>
                </div>

                {/* ビームライフル：中央に焦げた貫通穴 */}
                {outcome === 'WIN' && weapon === 'rifle' && (
                  <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
                    <div className="w-16 h-16 rounded-full bg-slate-950 border-4 border-orange-500 shadow-[0_0_22px_rgba(249,115,22,0.95),inset_0_0_16px_#000] anim-hole-pop" />
                  </div>
                )}

                {/* バルカン：小さい弾痕が連続で空く */}
                {outcome === 'WIN' && weapon === 'vulcan' && vulcanHoles.map((h, i) => (
                  <div
                    key={i}
                    style={{ top: h.top, left: h.left, animationDelay: h.delay }}
                    className="absolute w-5 h-5 -translate-x-1/2 -translate-y-1/2 rounded-full bg-slate-950 border-2 border-amber-400 shadow-[0_0_10px_rgba(251,191,36,0.95)] anim-vulcan-hole"
                  />
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

function PackCardTile({ card, isFlipped, ownedCount, onFlip, onInspect }) {
  const handlers = useLongPressHandlers({
    onLongPress: () => onInspect(card),
    onClick: onFlip,
  });
  return (
    <div {...handlers} className="flip-wrap h-36 cursor-pointer select-none">
      <div className={`flip-inner ${isFlipped ? 'flipped' : ''}`}>
        <div className="flip-face rounded-xl bg-gradient-to-br from-slate-800 via-blue-950 to-slate-900 border-2 border-sky-500/60 flex flex-col items-center justify-center p-2">
          <div className="text-xs font-black text-sky-300">{card.bonusOnly ? 'SP' : card.franchise === 'POKEMON' ? 'PKM' : 'GCG'}</div>
          <div className="text-[8px] text-slate-400 mt-1">TAP / 長押し</div>
        </div>
        <div className={`flip-face flip-back rounded-xl bg-slate-900 p-1.5 flex flex-col justify-between ${rarityGlowClass(card.rarity)}`}>
          <div className="flex justify-between items-center">
            <span className="text-[9px] font-black px-1.5 py-0.5 rounded bg-slate-700">{card.bonusOnly ? 'SP' : card.rarity === 'C' ? 'N' : card.rarity}</span>
            <span className="text-[9px] text-slate-400">所持:{ownedCount}</span>
          </div>
          <div className="h-12 my-1"><CardArt id={card.id} art={card.art} color={card.color} /></div>
          <div className="text-[10px] font-bold leading-tight line-clamp-2">{card.name}</div>
        </div>
      </div>
    </div>
  );
}

function DeckCardRow({ card, owned, inDeck, onDec, onInc, onInspect }) {
  const handlers = useLongPressHandlers({ onLongPress: () => onInspect(card) });
  return (
    <div {...handlers} className="flex items-center gap-2.5 bg-slate-900 p-2 rounded-xl border border-slate-800 select-none">
      <div className="w-12 h-12 rounded-lg overflow-hidden border border-slate-700 shrink-0 bg-slate-950">
        <CardArt id={card.id} art={card.art} color={card.color} />
      </div>
      <div className="flex-1 min-w-0">
        <div className="font-bold text-xs truncate">
          {card.name} <span className="text-amber-400">[{card.bonusOnly ? 'SP' : card.rarity === 'C' ? 'N' : card.rarity}]</span>
        </div>
        <div className="text-[10px] text-slate-400">
          Lv.{card.lv} / C.{card.cost} {card.type === 'UNIT' ? `/ AP${card.ap} HP${card.hp}` : card.type === 'BASE' ? `/ HP${card.hp}` : ''} / 所持:{owned}
        </div>
        <div className="text-[9px] text-sky-300/90 line-clamp-1 mt-0.5">{card.text}</div>
      </div>
      <div className="flex items-center gap-1.5 shrink-0" onMouseDown={(e) => e.stopPropagation()} onTouchStart={(e) => e.stopPropagation()}>
        <button onClick={onDec} className="w-7 h-7 bg-slate-800 rounded font-bold">-</button>
        <span className="w-5 text-center font-bold text-sm">{inDeck}</span>
        <button onClick={onInc} className="w-7 h-7 bg-sky-600 rounded font-bold">+</button>
      </div>
    </div>
  );
}

function BattleHandCard({ card, canPlay, onPlay, onInspect }) {
  const handlers = useLongPressHandlers({
    onLongPress: () => onInspect(card),
    onClick: onPlay,
  });
  return (
    <div {...handlers} className={`min-w-[104px] p-2 rounded-xl border select-none cursor-pointer ${canPlay ? 'border-emerald-400 bg-slate-900' : 'border-slate-800 bg-slate-950 opacity-60'}`}>
      <div className="flex justify-between text-[10px] font-black mb-1"><span className="text-amber-400">Lv.{card.lv}</span><span className="text-emerald-400">C.{card.cost}</span></div>
      <div className="h-10"><CardArt id={card.id} art={card.art} color={card.color} /></div>
      <div className="text-[10px] font-bold truncate mt-1">{card.name}</div>
      <div className="text-[9px] text-slate-400 line-clamp-2 mt-0.5">{card.text}</div>
    </div>
  );
}

function BattlefieldCard({ unit, isMine, canAttackNow, isSelected, isHit, isExploding, isShielded, isLrSpawn, isTargetable, onClick, onInspect }) {
  const showColor = isMine ? canAttackNow : true;
  const imgId = unit.artId || unit.id;
  const showEvoBadge = hasEvolutionRemaining(unit);
  const handlers = useLongPressHandlers({
    onLongPress: () => onInspect?.(unit),
    onClick,
  });
  return (
    <div
      {...handlers}
      className={`relative p-1.5 rounded-xl border bg-slate-900/95 overflow-hidden select-none cursor-pointer transition-all ${
        unit.rested ? 'card-tapped border-slate-600' : 'card-untapped'
      } ${isHit ? 'anim-card-hit' : ''} ${isLrSpawn ? 'anim-lr-spawn' : ''} ${
        isSelected ? 'border-amber-400 ring-2 ring-amber-400' : isTargetable ? 'border-rose-400 ring-1 ring-rose-400' : canAttackNow && isMine ? 'border-sky-400 shadow-[0_0_12px_rgba(56,189,248,0.45)]' : 'border-slate-700'
      }`}
    >
      <div className={`absolute inset-0 pointer-events-none transition-all ${showColor ? 'grayscale-0 opacity-45' : 'grayscale opacity-20'}`}>
        <CardArt id={imgId} art={unit.art} color={unit.color} />
      </div>
      <div className={`relative z-10 transition-all ${showColor ? 'grayscale-0' : 'grayscale opacity-70'}`}>
        <div className="h-10 relative rounded overflow-hidden border border-white/10">
          <CardArt id={imgId} art={unit.art} color={unit.color} />
          {unit.linked && <span className="absolute top-0 left-0 bg-amber-500 text-slate-950 text-[7px] px-1 rounded font-black">LINK</span>}
          {unit.energy > 0 && <span className="absolute top-0 right-0 bg-yellow-400 text-slate-950 text-[7px] px-1 rounded font-black">⚡{unit.energy}</span>}
          {showEvoBadge && <span className="absolute bottom-0 left-0 bg-emerald-400 text-slate-950 text-[7px] px-1 rounded font-black">✨進化</span>}
          {unit.summonedThisTurn && !unit.rested && <span className="absolute bottom-0 right-0 bg-slate-950/90 text-[8px] px-1 rounded text-slate-300 font-bold">待機</span>}
          {unit.rested && <span className="absolute bottom-0 right-0 bg-rose-950/90 text-[8px] px-1 rounded text-rose-300 font-bold">TAP</span>}
        </div>
        <div className="text-[10px] font-bold truncate mt-1 drop-shadow">{unit.name}</div>
        <div className={`text-[11px] font-black drop-shadow ${isMine ? 'text-sky-300' : 'text-rose-300'}`}>AP {unit.curAp} / HP {unit.curHp}</div>
      </div>
      {isExploding && (
        <div className="absolute inset-0 z-20 flex items-center justify-center pointer-events-none anim-explosion">
          <svg viewBox="0 0 100 100" className="w-full h-full drop-shadow-[0_0_16px_rgba(251,146,60,0.95)]">
            <polygon points="50,4 62,32 94,24 72,48 96,70 64,68 56,96 42,68 10,76 28,50 4,28 36,34" fill="#f97316" stroke="#fef08a" strokeWidth="4" />
            <circle cx="50" cy="50" r="18" fill="#ffffff" opacity="0.9" />
          </svg>
        </div>
      )}
      {isShielded && (
        <div className="absolute inset-0 z-20 flex items-center justify-center pointer-events-none anim-shield">
          <div className="w-full h-full rounded-xl border-2 border-sky-300 bg-sky-400/25 shadow-[inset_0_0_18px_rgba(125,211,252,0.9)] flex items-center justify-center">
            <span className="text-lg drop-shadow">🛡️</span>
          </div>
        </div>
      )}
    </div>
  );
}

function App() {
  const [screen, setScreen] = useState('OP');
  const [save, setSave] = useState(initSaveWithProfile);
  const [myDeckId, setMyDeckId] = useState(STARTER_DECKS[0].id);
  const [cpuDeckId, setCpuDeckId] = useState(STARTER_DECKS[2].id);
  const [bgmOn, setBgmOn] = useState(true);
  const [voiceOn, setVoiceOn] = useState(true);

  const [isOwner, setIsOwner] = useState(() => localStorage.getItem(OWNER_KEY) === '1');
  const [logoTaps, setLogoTaps] = useState(0);
  const [showPinModal, setShowPinModal] = useState(false);
  const [pinInput, setPinInput] = useState('');
  const [giftInput, setGiftInput] = useState('');
  const [issuedCode, setIssuedCode] = useState('');

  const [friendSearchId, setFriendSearchId] = useState('');
  const [foundPlayer, setFoundPlayer] = useState(null);
  const [friendSearchMsg, setFriendSearchMsg] = useState('');
  const [incomingFriendReq, setIncomingFriendReq] = useState(null);

  const [incomingInvite, setIncomingInvite] = useState(null);
  const [isWaiting, setIsWaiting] = useState(false);
  const [waitingList, setWaitingList] = useState([]);
  const [roomData, setRoomData] = useState(null);
  const [selectedOnlineDeckId, setSelectedOnlineDeckId] = useState(STARTER_DECKS[0].id);

  const [packCards, setPackCards] = useState([]);
  const [flippedIdx, setFlippedIdx] = useState({});

  const [editName, setEditName] = useState('マイオリジナルデッキ');
  const [editCards, setEditCards] = useState({});
  const [editFranchise, setEditFranchise] = useState('GUNDAM');
  const [colorFilter, setColorFilter] = useState('ALL');

  const [fb, setFb] = useState({ db: null, uid: null, status: '未接続' });
  const [roomCode, setRoomCode] = useState('');
  const [joinInput, setJoinInput] = useState('');
  const [onlineRole, setOnlineRole] = useState(null);
  const [lobbyMsg, setLobbyMsg] = useState('');

  const [game, setGame] = useState(null);
  const [selectedAttacker, setSelectedAttacker] = useState(null);
  const [pendingTargetAction, setPendingTargetAction] = useState(null);
  const [inspectCard, setInspectCard] = useState(null);
  const [showManual, setShowManual] = useState(false);
  const [manualTab, setManualTab] = useState('BASIC');
  const [toast, setToast] = useState('');
  const [speechText, setSpeechText] = useState('');
  const [hitUids, setHitUids] = useState([]);
  const [explodingUids, setExplodingUids] = useState([]);
  const [shieldedUids, setShieldedUids] = useState([]);
  const [attackFx, setAttackFx] = useState(null);
  const [zoneHit, setZoneHit] = useState(null);
  const [lrSpawnUid, setLrSpawnUid] = useState(null);
  const [pendingBlock, setPendingBlock] = useState(null);

  // 追加：召喚投影＆戦闘カットイン state
  const [summonFx, setSummonFx] = useState(null);
  const [battleCutin, setBattleCutin] = useState(null);

  const unsubRef = useRef(null);
  const inviteUnsubRef = useRef(null);
  const friendReqUnsubRef = useRef(null);
  const profileUnsubRef = useRef(null);
  const waitingUnsubRef = useRef(null);

  useEffect(() => () => {
    stopBGM();
    if (unsubRef.current) unsubRef.current();
    if (inviteUnsubRef.current) inviteUnsubRef.current();
    if (friendReqUnsubRef.current) friendReqUnsubRef.current();
    if (profileUnsubRef.current) profileUnsubRef.current();
    if (waitingUnsubRef.current) waitingUnsubRef.current();
  }, []);

  const toggleBgm = () => { if (bgmOn) { stopBGM(); setBgmOn(false); } else { startBGM(); setBgmOn(true); } };
  const showToast = (msg) => { setToast(msg); setTimeout(() => setToast(''), 2400); };
  const announce = (text) => { setSpeechText(text); speak(text, voiceOn); };
  const triggerWeaponFx = (weapon, dir, lane = 1) => { setAttackFx({ weapon, dir, lane, key: Date.now() }); setTimeout(() => setAttackFx(null), 680); };
  const triggerExplosions = (uids) => { if (!uids.length) return; setExplodingUids(uids); setTimeout(() => setExplodingUids([]), 780); };
  const triggerShields = (uids) => { if (!uids.length) return; setShieldedUids(uids); setTimeout(() => setShieldedUids([]), 880); };
  const triggerUnitHit = (uids) => { setHitUids(uids); setTimeout(() => setHitUids([]), 420); };
  const triggerZoneHit = (zone) => { setZoneHit(zone); setTimeout(() => setZoneHit(null), 420); };
  const triggerLrSpawn = (uid) => { setLrSpawnUid(uid); setTimeout(() => setLrSpawnUid(null), 1100); };
  const triggerSummonProjection = (card) => {
    setSummonFx({ ...card, key: Date.now() });
    setTimeout(() => setSummonFx(null), 1250);
  };
  const playBattleCutin = ({ attacker, defender, weapon, outcome }, onDone) => {
    setBattleCutin({ attacker, defender, weapon, outcome, key: Date.now() });
    if (outcome === 'WIN') {
      playSE(weapon);
      if (weapon === 'vulcan') {
        [100, 200, 300, 400].forEach((d) => setTimeout(() => playSE('vulcan'), d));
      }
      setTimeout(() => playSE('boom'), 520);
    } else if (outcome === 'DRAW') {
      setTimeout(() => playSE('boom'), 360);
    } else {
      setTimeout(() => playSE('boom'), 320);
    }
    setTimeout(() => {
      setBattleCutin(null);
      onDone?.();
    }, 1500);
  };

  const allDecks = [...STARTER_DECKS, ...save.customDecks];
  const getDeckCards = (id) => (allDecks.find((d) => d.id === id) || STARTER_DECKS[0]).cards;
  const getDeckName = (id) => (allDecks.find((d) => d.id === id) || STARTER_DECKS[0]).name;

  const syncProfileToCloud = async (db, nextSave) => {
    if (!db || !nextSave.playerId) return;
    try {
      await setDoc(
        doc(db, 'artifacts', APP_ID, 'public', 'data', 'players', nextSave.playerId),
        {
          playerId: nextSave.playerId,
          name: nextSave.playerName || 'パイロット',
          friends: Array.isArray(nextSave.friends) ? nextSave.friends : [],
          updatedAt: Date.now(),
        },
        { merge: true }
      );
    } catch {}
  };

  const updateSave = (next) => {
    setSave(next);
    persistSaveData(next);
    if (fb.db) syncProfileToCloud(fb.db, next);
  };

  const ensureFirebase = async () => {
    const res = await initFirebase();
    setFb({ db: res.db, uid: res.uid, status: res.error ? `エラー: ${res.error}` : '接続完了' });
    if (res.db && save.playerId) {
      const myProfileRef = doc(res.db, 'artifacts', APP_ID, 'public', 'data', 'players', save.playerId);
      try {
        const snap = await getDoc(myProfileRef);
        if (snap.exists()) {
          const cloud = snap.data();
          const cloudFriends = Array.isArray(cloud.friends) ? cloud.friends : [];
          if (cloudFriends.length > 0 || save.friends.length > 0) {
            const mergedMap = new Map();
            [...cloudFriends, ...save.friends].forEach((f) => {
              if (f && f.id) mergedMap.set(f.id, f);
            });
            const merged = Array.from(mergedMap.values());
            if (merged.length !== save.friends.length) {
              const next = { ...save, friends: merged };
              setSave(next);
              persistSaveData(next);
            }
          }
        }
        await syncProfileToCloud(res.db, save);
      } catch {}

      if (!profileUnsubRef.current) {
        profileUnsubRef.current = onSnapshot(myProfileRef, (snap) => {
          if (!snap.exists()) return;
          const cloudFriends = Array.isArray(snap.data().friends) ? snap.data().friends : [];
          setSave((prev) => {
            const map = new Map();
            [...(prev.friends || []), ...cloudFriends].forEach((f) => {
              if (f && f.id) map.set(f.id, f);
            });
            const merged = Array.from(map.values());
            if (merged.length === (prev.friends || []).length) return prev;
            const next = { ...prev, friends: merged };
            persistSaveData(next);
            return next;
          });
        });
      }

      if (!inviteUnsubRef.current) {
        inviteUnsubRef.current = onSnapshot(doc(res.db, 'artifacts', APP_ID, 'public', 'data', 'invites', save.playerId), (snap) => {
          if (snap.exists() && snap.data().roomCode) { playSE('rare'); setIncomingInvite(snap.data()); } else setIncomingInvite(null);
        });
      }

      if (!friendReqUnsubRef.current) {
        friendReqUnsubRef.current = onSnapshot(doc(res.db, 'artifacts', APP_ID, 'public', 'data', 'friend_requests', save.playerId), (snap) => {
          if (snap.exists() && snap.data().fromId) {
            playSE('rare');
            setIncomingFriendReq(snap.data());
          } else {
            setIncomingFriendReq(null);
          }
        });
      }
    }

    if (res.db && !waitingUnsubRef.current) {
      waitingUnsubRef.current = onSnapshot(collection(res.db, 'artifacts', APP_ID, 'public', 'data', 'waiting_room'), (snap) => {
        const now = Date.now(); const rows = [];
        snap.forEach((d) => { const data = d.data(); if (data && now - (data.updatedAt || 0) < 120000) rows.push({ id: d.id, ...data }); });
        rows.sort((a, b) => (b.updatedAt || 0) - (a.updatedAt || 0));
        setWaitingList(rows);
      });
    }
    return res;
  };

  useEffect(() => { if (screen === 'HOME' && !fb.db) ensureFirebase(); }, [screen]);

  useEffect(() => {
    if (!isWaiting || !fb.db || !save.playerId) return;
    const timer = setInterval(() => {
      setDoc(doc(fb.db, 'artifacts', APP_ID, 'public', 'data', 'waiting_room', save.playerId), {
        playerId: save.playerId, name: save.playerName || 'パイロット', deckName: getDeckName(myDeckId), updatedAt: Date.now(),
      }).catch(() => {});
    }, 30000);
    return () => clearInterval(timer);
  }, [isWaiting, fb.db, save.playerId, save.playerName, myDeckId]);

  const enterWaitingRoom = async () => {
    const { db, error } = await ensureFirebase(); if (!db) return setLobbyMsg(error || 'Firebase未設定');
    await setDoc(doc(db, 'artifacts', APP_ID, 'public', 'data', 'waiting_room', save.playerId), { playerId: save.playerId, name: save.playerName || 'パイロット', deckName: getDeckName(myDeckId), updatedAt: Date.now() });
    setIsWaiting(true); playSE('click'); showToast('待機所に入室しました！');
  };
  const leaveWaitingRoom = async () => {
    setIsWaiting(false);
    if (fb.db && save.playerId) await deleteDoc(doc(fb.db, 'artifacts', APP_ID, 'public', 'data', 'waiting_room', save.playerId)).catch(() => {});
  };

  const searchFriendById = async () => {
    const id = friendSearchId.trim().toUpperCase();
    setFoundPlayer(null);
    if (id.length !== 6) return setFriendSearchMsg('6桁のIDを入力してください');
    if (id === save.playerId) return setFriendSearchMsg('自分のIDです');
    const { db, error } = await ensureFirebase();
    if (!db) return setFriendSearchMsg(error || 'Firebase未接続');
    setFriendSearchMsg('検索中...');
    const snap = await getDoc(doc(db, 'artifacts', APP_ID, 'public', 'data', 'players', id));
    if (!snap.exists()) {
      setFriendSearchMsg('プレイヤーが見つかりませんでした（相手も一度アプリを開いている必要があります）');
      return;
    }
    const p = snap.data();
    setFoundPlayer({ id: p.playerId || id, name: p.name || 'パイロット' });
    setFriendSearchMsg('');
  };

  const sendFriendRequest = async (target) => {
    if (!target) return;
    const { db, error } = await ensureFirebase();
    if (!db) return setFriendSearchMsg(error || 'Firebase未接続');
    if (save.friends.some((f) => f.id === target.id)) return showToast('すでにフレンド登録済みです');
    await setDoc(doc(db, 'artifacts', APP_ID, 'public', 'data', 'friend_requests', target.id), {
      fromId: save.playerId,
      fromName: save.playerName || 'パイロット',
      createdAt: Date.now(),
    });
    playSE('click');
    showToast(`${target.name} にフレンド申請を送りました！`);
    setFoundPlayer(null);
    setFriendSearchId('');
  };

  const acceptFriendRequest = async () => {
    if (!incomingFriendReq) return;
    const { db } = await ensureFirebase();
    const sender = { id: incomingFriendReq.fromId, name: incomingFriendReq.fromName || 'パイロット' };

    const myNextFriends = save.friends.some((f) => f.id === sender.id)
      ? save.friends
      : [...save.friends, sender];
    const nextSave = { ...save, friends: myNextFriends };
    updateSave(nextSave);

    if (db) {
      try {
        const senderRef = doc(db, 'artifacts', APP_ID, 'public', 'data', 'players', sender.id);
        const sSnap = await getDoc(senderRef);
        const sFriends = sSnap.exists() && Array.isArray(sSnap.data().friends) ? sSnap.data().friends : [];
        if (!sFriends.some((f) => f.id === save.playerId)) {
          await setDoc(senderRef, { friends: [...sFriends, { id: save.playerId, name: save.playerName || 'パイロット' }], updatedAt: Date.now() }, { merge: true });
        }
        await deleteDoc(doc(db, 'artifacts', APP_ID, 'public', 'data', 'friend_requests', save.playerId));
      } catch {}
    }
    setIncomingFriendReq(null);
    playSE('rare');
    showToast(`🤝 ${sender.name} と相互フレンドになりました！`);
  };

  const declineFriendRequest = async () => {
    if (fb.db && save.playerId) {
      await deleteDoc(doc(fb.db, 'artifacts', APP_ID, 'public', 'data', 'friend_requests', save.playerId)).catch(() => {});
    }
    setIncomingFriendReq(null);
  };

  const removeFriend = (fid) => {
    updateSave({ ...save, friends: save.friends.filter((f) => f.id !== fid) });
    showToast('フレンド一覧から削除しました');
  };

  const handleLogoTap = () => {
    setScreen('HOME'); const next = logoTaps + 1;
    if (next >= 5) { setLogoTaps(0); if (isOwner) showToast('すでにオーナーモードONです'); else { setPinInput(''); setShowPinModal(true); } } else setLogoTaps(next);
  };
  const submitPin = () => { if (pinInput === OWNER_PIN) { localStorage.setItem(OWNER_KEY, '1'); setIsOwner(true); setShowPinModal(false); playSE('rare'); showToast('👑 オーナーモード解放！'); } else showToast('PINが違います'); };
  const disableOwner = () => { localStorage.removeItem(OWNER_KEY); setIsOwner(false); setIssuedCode(''); };

  const redeemGiftCode = () => {
    const parsed = verifyGiftCode(giftInput); if (!parsed) return showToast('無効なギフトコードです');
    const used = save.usedCodes || []; if (used.includes(parsed.code)) return showToast('使用済みです');
    if (parsed.kind === 'BONUS') {
      updateSave({ ...save, bonusTickets: (save.bonusTickets || 0) + parsed.amount, usedCodes: [...used, parsed.code] });
      setGiftInput(''); playSE('rare'); showToast(`👑 ボーナスチケット +${parsed.amount}枚 を受け取りました！`);
      return;
    }
    updateSave({ ...save, gp: save.gp + parsed.amount, usedCodes: [...used, parsed.code] });
    setGiftInput(''); playSE('rare'); showToast(`🎁 +${parsed.amount} GP！`);
  };

  const createRoomPayload = (uid, logMsg) => ({
    status: 'WAITING',
    hostUid: uid,
    hostName: save.playerName || 'P1',
    guestName: '',
    turn: 1,
    active: 'P1',
    winner: null,
    p1Ready: false,
    p2Ready: false,
    p1DeckName: '',
    p2DeckName: '',
    P1: null,
    P2: null,
    log: logMsg,
  });

  const inviteTargetPlayer = async (targetId, targetName) => {
    const { db, uid, error } = await ensureFirebase(); if (!db) return setLobbyMsg(error || 'Firebase未設定');
    const code = makeCode6();
    await setDoc(doc(db, 'artifacts', APP_ID, 'public', 'data', 'rooms', code), createRoomPayload(uid, `${targetName} の参加を待っています...`));
    await setDoc(doc(db, 'artifacts', APP_ID, 'public', 'data', 'invites', targetId), { fromId: save.playerId, fromName: save.playerName || 'パイロット', roomCode: code, createdAt: Date.now() });
    setRoomCode(code); setOnlineRole('P1'); setSelectedOnlineDeckId(myDeckId); setLobbyMsg(`${targetName} に対戦申込を送りました！相手が受けたらデッキ選択に進みます。`); playSE('rare'); subscribeRoom(db, code);
  };

  const acceptInvite = async () => {
    if (!incomingInvite) return; const targetCode = incomingInvite.roomCode; if (isWaiting) await leaveWaitingRoom();
    if (fb.db && save.playerId) await deleteDoc(doc(fb.db, 'artifacts', APP_ID, 'public', 'data', 'invites', save.playerId)).catch(() => {});
    setIncomingInvite(null); await joinRoomByCode(targetCode);
  };
  const declineInvite = async () => {
    if (fb.db && save.playerId) await deleteDoc(doc(fb.db, 'artifacts', APP_ID, 'public', 'data', 'invites', save.playerId)).catch(() => {});
    setIncomingInvite(null);
  };

  const createRoom = async () => {
    const { db, uid, error } = await ensureFirebase(); if (!db) return setLobbyMsg(error || 'Firebase未設定');
    const code = makeCode6();
    await setDoc(doc(db, 'artifacts', APP_ID, 'public', 'data', 'rooms', code), createRoomPayload(uid, '対戦相手の参加を待っています...'));
    setRoomCode(code); setOnlineRole('P1'); setSelectedOnlineDeckId(myDeckId); setLobbyMsg(`ルーム ${code} を作成しました！`); subscribeRoom(db, code);
  };

  const joinRoomByCode = async (rawCode) => {
    const code = rawCode.trim().toUpperCase(); if (code.length !== 6) return setLobbyMsg('6桁のコードを入力');
    const { db, uid, error } = await ensureFirebase(); if (!db) return setLobbyMsg(error || 'Firebase未設定');
    const ref = doc(db, 'artifacts', APP_ID, 'public', 'data', 'rooms', code); const snap = await getDoc(ref);
    if (!snap.exists()) return setLobbyMsg('ルームが見つかりません'); if (isWaiting) await leaveWaitingRoom();
    await updateDoc(ref, {
      status: 'DECK_SELECT',
      guestUid: uid,
      guestName: save.playerName || 'P2',
      p1Ready: false,
      p2Ready: false,
      log: 'お互いのデッキを選択中...',
    });
    setRoomCode(code); setOnlineRole('P2'); setSelectedOnlineDeckId(myDeckId); subscribeRoom(db, code);
  };

  const subscribeRoom = (db, code) => {
    if (unsubRef.current) unsubRef.current();
    unsubRef.current = onSnapshot(doc(db, 'artifacts', APP_ID, 'public', 'data', 'rooms', code), (snap) => {
      if (!snap.exists()) return;
      const data = snap.data();
      setRoomData(data);
      if (data.status === 'DECK_SELECT') {
        if (isWaiting) leaveWaitingRoom();
        setScreen('DECK_SELECT');
      } else if (data.status === 'PLAYING' && data.P1 && data.P2) {
        if (isWaiting) leaveWaitingRoom();
        setGame(data);
        setScreen('BATTLE');
      }
    });
  };

  const confirmOnlineDeck = async () => {
    if (!fb.db || !roomCode || !onlineRole || !roomData) return;
    const ref = doc(fb.db, 'artifacts', APP_ID, 'public', 'data', 'rooms', roomCode);
    const chosenCards = getDeckCards(selectedOnlineDeckId);
    const chosenName = getDeckName(selectedOnlineDeckId);
    const patch = onlineRole === 'P1'
      ? { P1: makePlayer(chosenCards), p1DeckName: chosenName, p1Ready: true }
      : { P2: makePlayer(chosenCards), p2DeckName: chosenName, p2Ready: true };

    const bothReady = (onlineRole === 'P1' ? true : roomData.p1Ready) && (onlineRole === 'P2' ? true : roomData.p2Ready);
    if (bothReady) {
      patch.status = 'PLAYING';
      patch.log = 'オンライン対戦開始！P1のターンです。';
    }
    await updateDoc(ref, patch);
    playSE(bothReady ? 'rare' : 'click');
    showToast(bothReady ? 'バトル開始！' : '準備完了！相手を待っています...');
  };

  const cancelDeckSelect = async () => {
    if (unsubRef.current) { unsubRef.current(); unsubRef.current = null; }
    setRoomData(null); setRoomCode(''); setOnlineRole(null); setScreen('HOME');
  };

  const startCpuBattle = () => {
    if (bgmOn) startBGM(); if (isWaiting) leaveWaitingRoom();
    playSE('rare'); announce('ミッション開始！全機、出撃準備！');
    setOnlineRole(null); setPendingBlock(null); setSelectedAttacker(null); setPendingTargetAction(null);
    setGame({ turn: 1, active: 'P1', winner: null, P1: makePlayer(getDeckCards(myDeckId)), P2: makePlayer(getDeckCards(cpuDeckId)), log: 'バトル開始！あなたのターンです。' });
    setScreen('BATTLE');
  };

  const syncGame = async (nextGame) => {
    setGame(nextGame);
    if (nextGame.winner) {
      const iWon = (onlineRole || 'P1') === nextGame.winner;
      if (iWon) { const reward = onlineRole ? 500 : 300; updateSave({ ...save, gp: save.gp + reward }); showToast(`勝利！ +${reward} GP 獲得！`); }
    }
    if (onlineRole && fb.db && roomCode) await updateDoc(doc(fb.db, 'artifacts', APP_ID, 'public', 'data', 'rooms', roomCode), nextGame);
  };

  const myKey = onlineRole || 'P1';
  const oppKey = myKey === 'P1' ? 'P2' : 'P1';
  const isMyTurn = game && game.active === myKey && !game.winner && !pendingBlock && !battleCutin;
  const canUnitAttack = (u) => u && !u.rested && !u.summonedThisTurn;

  const giveEnergy = (unitIdx) => {
    if (!isMyTurn) return;
    const g = structuredClone(game);
    const me = g[myKey];
    const unit = me.field[unitIdx];
    if (!unit || unit.franchise !== 'POKEMON') return;
    if (me.res < 1) return showToast('リソースが足りません（1必要）');

    me.res -= 1;
    unit.energy = (unit.energy || 0) + 1;

    const evoDef = unit.evo;
    const canEvo = hasEvolutionRemaining(unit);
    let evolvedMsg = '';
    if (evoDef && unit.energy >= evoDef.at && !unit.evolved1) {
      unit.evolved1 = true; unit.name = evoDef.name; unit.curAp = evoDef.ap; unit.curHp = evoDef.hp; unit.kw = evoDef.kw || unit.kw;
      if (EVO_ART_MAP[evoDef.name]) unit.artId = EVO_ART_MAP[evoDef.name];
      playSE('rare'); evolvedMsg = `✨ ${evoDef.name}に進化！`; announce(`${evoDef.name}に進化した！`);
      triggerSummonProjection(unit);
    } else if (evoDef?.next && unit.energy >= evoDef.next.at && !unit.evolved2) {
      unit.evolved2 = true; unit.name = evoDef.next.name; unit.curAp = evoDef.next.ap; unit.curHp = evoDef.next.hp; unit.kw = evoDef.next.kw || unit.kw;
      if (EVO_ART_MAP[evoDef.next.name]) unit.artId = EVO_ART_MAP[evoDef.next.name];
      playSE('rare'); evolvedMsg = `🔥 最終進化！${evoDef.next.name}！`; announce(`最終進化！${evoDef.next.name}！`);
      triggerSummonProjection(unit);
    } else {
      unit.curAp = Math.round(((unit.curAp || 0) + 0.5) * 10) / 10;
      playSE('click');
      evolvedMsg = canEvo
        ? `⚡ ${unit.name}にエネルギー付与（計${unit.energy}個）`
        : `⚡ ${unit.name}にエネ付与＆AP+0.5（計${unit.energy}個）`;
    }

    g.log = evolvedMsg; showToast(evolvedMsg); setSelectedAttacker(null); syncGame(g);
  };

  const playCard = (cardIdx) => {
    if (!isMyTurn) return;
    const me = game[myKey]; const opp = game[oppKey]; const card = me.hand[cardIdx];
    if (card.lv > me.lv || card.cost > me.res) return showToast('Lvまたはリソース不足！');

    if (card.type === 'PILOT') {
      if (me.field.length === 0) return showToast('搭乗先の機体・ポケモンが場にいません！');
      setPendingTargetAction({ cardIdx, card, mode: 'PILOT' });
      return;
    }
    if (card.type === 'CMD' && ['dmg3', 'ball1', 'ball2', 'ball3'].includes(card.effect)) {
      if (opp.field.length === 0 && !opp.base) return showToast('対象がいません！');
      setPendingTargetAction({ cardIdx, card, mode: 'CMD_DMG' });
      return;
    }

    const g = structuredClone(game);
    const gm = g[myKey]; const go = g[oppKey];
    gm.res -= card.cost; gm.hand.splice(cardIdx, 1);

    if (card.type === 'UNIT') {
      const deployed = { ...card, curHp: card.hp, curAp: card.ap, rested: false, summonedThisTurn: true, linked: false, energy: 0 };
      gm.field.push(deployed);
      triggerSummonProjection(deployed);
      if (card.rarity === 'LR') { playSE('rare'); triggerLrSpawn(deployed.uid); announce(`レジェンド降臨！${card.name}！`); }
      else { playSE('click'); announce(`${card.name}、出撃！`); }
      const damagedOpp = [];
      if (card.effect === 'aoe1') go.field.forEach((u) => { u.curHp -= 1; damagedOpp.push(u.uid); });
      if (card.effect === 'aoe2') { playSE('boom'); go.field.forEach((u) => { u.curHp -= 2; damagedOpp.push(u.uid); }); }
      if (card.effect === 'ping1' && go.field[0]) { go.field[0].curHp -= 1; damagedOpp.push(go.field[0].uid); }
      if (card.effect === 'heal1') { gm.shields = Math.min(6, gm.shields + 1); showToast('シールド +1 回復！'); }
      const deadOpp = go.field.filter((u) => u.curHp <= 0).map((u) => u.uid);
      if (damagedOpp.length) triggerUnitHit(damagedOpp);
      if (deadOpp.length) { playSE('boom'); triggerExplosions(deadOpp); }
      go.field = go.field.filter((u) => u.curHp > 0);
      g.log = `${card.name} を配備`;
    } else if (card.type === 'CMD') {
      if (card.effect === 'ballAll3') {
        playSE('rare'); triggerWeaponFx('rifle', 'up', 1);
        const caught = [];
        go.field.forEach((u) => { u.curHp -= 3; });
        const dead = go.field.filter((u) => u.curHp <= 0);
        dead.forEach((u) => {
          if (gm.field.length < 5) {
            gm.field.push({ ...u, uid: `caught_${Date.now()}_${Math.random()}`, curHp: Math.max(1, u.hp), curAp: u.ap, rested: true, summonedThisTurn: true, linked: false });
            caught.push(u.name);
          }
        });
        go.field = go.field.filter((u) => u.curHp > 0);
        announce('マスターボール発動！');
        g.log = caught.length ? `マスターボールで ${caught.join('、')} を捕獲！` : 'マスターボールで敵全体に3ダメージ！';
      } else {
        playSE('beam'); triggerWeaponFx('rifle', 'up', 1);
        const damagedOpp = [];
        if (card.effect === 'aoe1') go.field.forEach((u) => { u.curHp -= 1; damagedOpp.push(u.uid); });
        if (card.effect === 'heal1') { gm.shields = Math.min(6, gm.shields + 1); showToast('シールド +1！'); }
        if (card.effect === 'draw2') { for (let i = 0; i < 2; i++) if (gm.deck.length) gm.hand.push(gm.deck.shift()); }
        if (card.effect === 'buffAll2') gm.field.forEach((u) => (u.curAp += 2));
        const deadOpp = go.field.filter((u) => u.curHp <= 0).map((u) => u.uid);
        if (damagedOpp.length) triggerUnitHit(damagedOpp);
        if (deadOpp.length) { playSE('boom'); triggerExplosions(deadOpp); }
        go.field = go.field.filter((u) => u.curHp > 0);
        g.log = `${card.name} を発動しました。`;
      }
    } else if (card.type === 'BASE') {
      gm.base = { ...card, curHp: card.hp, maxHp: card.hp };
      triggerSummonProjection(gm.base);
      playSE('rare'); if (gm.deck.length) gm.hand.push(gm.deck.shift());
      announce(`${card.name}、ベースエリアに配備完了！`);
      g.log = `🏰 ${card.name} を配備し1枚ドロー！`;
    }
    syncGame(g);
  };

  const confirmTargetAction = (targetType, targetIdx) => {
    if (!pendingTargetAction) return;
    const { cardIdx, card, mode } = pendingTargetAction;
    const g = structuredClone(game);
    const me = g[myKey]; const opp = g[oppKey];
    me.res -= card.cost; me.hand.splice(cardIdx, 1);

    if (mode === 'PILOT') {
      const target = me.field[targetIdx];
      if (target) {
        const isLink = isPilotLink(card, target);
        target.curAp += card.ap; target.curHp += card.hp;
        if (isLink) {
          target.linked = true; target.summonedThisTurn = false; target.rested = false;
          playSE('rare'); announce(`リンク成立！${card.name} × ${target.name}！即行動可能！`);
          g.log = `⚡ リンク成立！${card.name} × ${target.name}（即攻撃可能！）`;
        } else {
          playSE('click'); announce(`${card.name}、${target.name}に搭乗！`);
          g.log = `${card.name} が ${target.name} に搭乗`;
        }
      }
    } else if (mode === 'CMD_DMG') {
      const dmg = card.effect === 'ball1' ? 1 : card.effect === 'ball2' ? 2 : 3;
      const isBall = card.effect.startsWith('ball');
      playSE(isBall ? 'rare' : 'beam'); triggerWeaponFx('rifle', 'up', 1);

      if (targetType === 'BASE' && opp.base) {
        opp.base.curHp -= dmg;
        if (opp.base.curHp <= 0) { playSE('boom'); g.log = `💥 ${card.name}で敵ベース破壊！`; opp.base = null; }
        else g.log = `${card.name} → 敵ベースに${dmg}ダメ（残HP ${opp.base.curHp}）`;
      } else if (targetType === 'UNIT' && opp.field[targetIdx]) {
        const def = opp.field[targetIdx];
        def.curHp -= dmg;
        triggerUnitHit([def.uid]);
        if (def.curHp <= 0) {
          playSE('boom'); triggerExplosions([def.uid]);
          if (isBall && me.field.length < 5) {
            me.field.push({ ...def, uid: `caught_${Date.now()}`, curHp: Math.max(1, def.hp), curAp: def.ap, rested: true, summonedThisTurn: true, linked: false });
            announce(`やったー！${def.name}を捕まえた！`);
            g.log = `🔴 ${card.name} で ${def.name} を捕獲して自分の場に出した！`;
          } else {
            g.log = `${card.name} で ${def.name} を撃破！`;
          }
          opp.field = opp.field.filter((u) => u.curHp > 0);
        } else {
          g.log = `${card.name} → ${def.name} に${dmg}ダメ`;
        }
      }
    }
    setPendingTargetAction(null); syncGame(g);
  };

  const attackTarget = (targetIdx) => {
    if (!isMyTurn || selectedAttacker === null) return;
    const g = structuredClone(game);
    const me = g[myKey]; const opp = g[oppKey];
    const atk = me.field[selectedAttacker];
    if (!canUnitAttack(atk)) return;

    const weapon = getWeaponType(atk);
    const lane = targetIdx === 'SHIELD' || targetIdx === 'BASE' ? 1 : targetIdx % 3;
    atk.rested = true;
    if (atk.effect === 'atkBuff2') atk.curAp += 2;

    if (targetIdx === 'BASE' || (targetIdx === 'SHIELD' && opp.base)) {
      if (!opp.base) return;
      playSE(weapon); triggerWeaponFx(weapon, 'up', lane);
      opp.base.curHp -= atk.curAp; triggerZoneHit('TOP');
      if (opp.base.curHp <= 0) { playSE('boom'); announce(`${atk.name}が敵ベースを破壊！`); g.log = `💥 ${atk.name} が敵ベースを破壊！`; opp.base = null; }
      else g.log = `${atk.name} → 敵ベース（残HP ${opp.base.curHp}）`;
      setSelectedAttacker(null); syncGame(g);
      return;
    }

    if (targetIdx === 'SHIELD') {
      playSE(weapon); triggerWeaponFx(weapon, 'up', lane);
      if (opp.shields <= 0) { g.winner = myKey; playSE('boom'); triggerZoneHit('TOP'); announce('フィニッシュブロー！勝利だ！'); g.log = `${atk.name} のトドメの一撃！勝利！`; }
      else { opp.shields -= 1; playSE('boom'); triggerZoneHit('TOP'); g.log = opp.shields <= 0 ? '最後のシールド破壊！あと1回で勝利！' : `ダイレクトアタック！残りシールド ${opp.shields}`; }
      setSelectedAttacker(null); syncGame(g);
      return;
    }

    // ユニット同士のバトル：カットイン演出後に盤面を確定
    const def = opp.field[targetIdx];
    const atkSnap = { ...atk };
    const defSnap = { ...def };
    const simDefHp = def.curHp - atk.curAp;
    const firstStrikeKill = atk.kw?.includes('先制') && simDefHp <= 0;
    const simAtkHp = firstStrikeKill ? atk.curHp : atk.curHp - def.curAp;
    const defDies = simDefHp <= 0;
    const atkDies = simAtkHp <= 0;
    const outcome = defDies && !atkDies ? 'WIN' : defDies && atkDies ? 'DRAW' : 'LOSE';

    setSelectedAttacker(null);
    playBattleCutin({ attacker: atkSnap, defender: defSnap, weapon, outcome }, () => {
      def.curHp = simDefHp;
      atk.curHp = simAtkHp;
      const deadList = [];
      if (def.curHp <= 0) deadList.push(def.uid);
      if (atk.curHp <= 0) deadList.push(atk.uid);
      triggerUnitHit([def.uid, ...(firstStrikeKill ? [] : [atk.uid])]);
      if (deadList.length) triggerExplosions(deadList);
      g.log = `${atk.name} → ${def.name}${outcome === 'WIN' ? ' 撃破！' : outcome === 'DRAW' ? ' 相打ち！' : ' 反撃で撃破された！'}`;
      me.field = me.field.filter((u) => u.curHp > 0);
      opp.field = opp.field.filter((u) => u.curHp > 0);
      syncGame(g);
    });
  };

  const endTurn = () => {
    if (!isMyTurn) return;
    const g = structuredClone(game);
    g.active = oppKey; g.turn += 1;
    const nextP = g[oppKey];
    nextP.maxRes = Math.min(10, nextP.maxRes + 1); nextP.res = nextP.maxRes; nextP.lv = Math.min(10, nextP.lv + 1);
    nextP.field.forEach((u) => { u.rested = false; u.summonedThisTurn = false; });
    if (nextP.deck.length) nextP.hand.push(nextP.deck.shift());
    g.log = `ターン ${g.turn}：相手のターン`; setSelectedAttacker(null); syncGame(g);
  };

  const finishCpuTurn = (g) => {
    if (!g.winner) {
      g.active = 'P1'; g.turn += 1;
      g.P1.maxRes = Math.min(10, g.P1.maxRes + 1); g.P1.res = g.P1.maxRes; g.P1.lv = Math.min(10, g.P1.lv + 1);
      g.P1.field.forEach((u) => { u.rested = false; u.summonedThisTurn = false; });
      if (g.P1.deck.length) g.P1.hand.push(g.P1.deck.shift());
      g.log = 'あなたのターン開始！全機アンタップ！';
    }
    setGame(g);
  };

  const resolveBlock = (blockerIdx) => {
    if (!pendingBlock) return;
    const g = structuredClone(pendingBlock.state);
    const atk = g.P2.field.find((u) => u.uid === pendingBlock.attackerUid);
    if (!atk) { setPendingBlock(null); finishCpuTurn(g); return; }

    if (blockerIdx !== null && g.P1.field[blockerIdx]) {
      const blk = g.P1.field[blockerIdx];
      blk.rested = true;
      const weapon = getWeaponType(atk);
      const atkSnap = { ...atk };
      const blkSnap = { ...blk };
      const simBlkHp = blk.curHp - atk.curAp;
      const simAtkHp = atk.curHp - blk.curAp;
      const outcome = simBlkHp <= 0 && simAtkHp > 0 ? 'WIN' : simBlkHp <= 0 && simAtkHp <= 0 ? 'DRAW' : 'LOSE';

      setPendingBlock(null);
      playBattleCutin({ attacker: atkSnap, defender: blkSnap, weapon, outcome }, () => {
        blk.curHp = simBlkHp;
        atk.curHp = simAtkHp;
        const deadList = [];
        if (blk.curHp <= 0) deadList.push(blk.uid);
        if (atk.curHp <= 0) deadList.push(atk.uid);
        triggerShields([blk.uid]);
        triggerUnitHit([blk.uid, atk.uid]);
        if (deadList.length) triggerExplosions(deadList);
        g.log = `${blk.name} がブロック！`;
        g.P1.field = g.P1.field.filter((u) => u.curHp > 0);
        g.P2.field = g.P2.field.filter((u) => u.curHp > 0);
        finishCpuTurn(g);
      });
      return;
    }

    if (g.P1.base) {
      g.P1.base.curHp -= atk.curAp; triggerZoneHit('BOTTOM');
      if (g.P1.base.curHp <= 0) { playSE('boom'); g.P1.base = null; g.log = 'ベースが破壊された！'; }
      else g.log = `ベースに攻撃（残HP ${g.P1.base.curHp}）`;
    } else if (g.P1.shields <= 0) { g.winner = 'P2'; playSE('boom'); triggerZoneHit('BOTTOM'); }
    else { g.P1.shields -= 1; playSE('boom'); triggerZoneHit('BOTTOM'); g.log = `シールド被弾！残り ${g.P1.shields}`; }
    setPendingBlock(null); finishCpuTurn(g);
  };

  useEffect(() => {
    if (screen !== 'BATTLE' || onlineRole || !game || game.active !== 'P2' || game.winner || pendingBlock || battleCutin) return;
    const timer = setTimeout(() => {
      const g = structuredClone(game);
      const cpu = g.P2; const pl = g.P1;
      const playableIdx = cpu.hand.findIndex((c) => (c.type === 'UNIT' || c.type === 'BASE') && c.lv <= cpu.lv && c.cost <= cpu.res);
      if (playableIdx !== -1) {
        const c = cpu.hand.splice(playableIdx, 1)[0]; cpu.res -= c.cost;
        if (c.type === 'BASE') { cpu.base = { ...c, curHp: c.hp, maxHp: c.hp }; if (cpu.deck.length) cpu.hand.push(cpu.deck.shift()); }
        else cpu.field.push({ ...c, curHp: c.hp, curAp: c.ap, rested: false, summonedThisTurn: true, linked: false, energy: 0 });
      }
      const attacker = cpu.field.find((u) => !u.rested && !u.summonedThisTurn);
      if (attacker) {
        const weapon = getWeaponType(attacker); attacker.rested = true; playSE(weapon); triggerWeaponFx(weapon, 'down', 1);
        const blockers = pl.field.map((u, i) => ({ u, i })).filter(({ u }) => !u.rested && u.kw?.includes('ブロッカー'));
        if (blockers.length > 0) { playSE('block'); triggerShields(blockers.map(({ u }) => u.uid)); setPendingBlock({ state: g, attackerUid: attacker.uid, attackerName: attacker.name, attackerAp: attacker.curAp, blockers }); return; }
        if (pl.base) {
          pl.base.curHp -= attacker.curAp; triggerZoneHit('BOTTOM');
          if (pl.base.curHp <= 0) { playSE('boom'); pl.base = null; }
        } else if (pl.shields <= 0) { g.winner = 'P2'; playSE('boom'); triggerZoneHit('BOTTOM'); }
        else { playSE('boom'); pl.shields -= 1; triggerZoneHit('BOTTOM'); }
      }
      finishCpuTurn(g);
    }, 900);
    return () => clearTimeout(timer);
  }, [game, screen, onlineRole, pendingBlock, battleCutin]);

  const openPack = (pack, times = 1) => {
    const totalCost = pack.cost * times;
    if (save.gp < totalCost) return showToast(`GP不足 (必要:${totalCost})`);
    let drawn = []; for (let i = 0; i < times; i++) drawn = drawn.concat(rollPack(pack.id));
    const nextInv = { ...save.inventory }; drawn.forEach((c) => { nextInv[c.id] = (nextInv[c.id] || 0) + 1; });
    updateSave({ ...save, gp: save.gp - totalCost, inventory: nextInv });
    setPackCards(drawn); setFlippedIdx({}); playSE('click');
  };

  const openBonusPack = () => {
    if ((save.bonusTickets || 0) <= 0) return showToast('ボーナスチケットがありません！');
    const drawn = rollBonusPackOne();
    const nextInv = { ...save.inventory };
    drawn.forEach((c) => { nextInv[c.id] = (nextInv[c.id] || 0) + 1; });
    updateSave({ ...save, bonusTickets: save.bonusTickets - 1, inventory: nextInv });
    setPackCards(drawn); setFlippedIdx({}); playSE('rare');
    showToast(`👑 ${drawn[0].name} を獲得！`);
  };

  const flipCard = (idx, rarity) => { if (flippedIdx[idx]) return; setFlippedIdx((p) => ({ ...p, [idx]: true })); playSE(rarity === 'LR' || rarity === 'SR' ? 'rare' : 'flip'); };
  const flipAllCards = () => { packCards.forEach((c, i) => setTimeout(() => { setFlippedIdx((p) => ({ ...p, [i]: true })); if (i === packCards.length - 1 || c.rarity === 'LR') playSE(c.rarity === 'LR' || c.rarity === 'SR' ? 'rare' : 'flip'); }, i * 70)); };

  const totalEditCount = Object.values(editCards).reduce((a, b) => a + b, 0);
  const switchDeckFranchise = (f) => {
    if (totalEditCount > 0 && f !== editFranchise) {
      if (!window.confirm('ガンダム系とポケモン系は混ぜられません。現在のデッキ選択をリセットして切り替えますか？')) return;
      setEditCards({});
    }
    setEditFranchise(f);
  };

  const saveCustomDeck = () => {
    if (totalEditCount !== 50) return showToast(`現在 ${totalEditCount} 枚です。50枚にしてください`);
    const flat = []; Object.entries(editCards).forEach(([id, n]) => { for (let i = 0; i < n; i++) flat.push(id); });
    const newDeck = { id: `custom_${Date.now()}`, name: `${editFranchise === 'POKEMON' ? '【ポケモン】' : '【ガンダム】'}${editName || 'オリジナル'}`, cards: flat };
    updateSave({ ...save, customDecks: [...save.customDecks, newDeck] });
    setMyDeckId(newDeck.id); showToast('デッキを保存しました！'); setScreen('HOME');
  };

  const deleteCustomDeck = (id) => { updateSave({ ...save, customDecks: save.customDecks.filter((d) => d.id !== id) }); if (myDeckId === id) setMyDeckId(STARTER_DECKS[0].id); };

  if (screen === 'OP') {
    return (
      <div onClick={() => { if (bgmOn) startBGM(); playSE('rare'); setScreen('HOME'); }} className="h-full flex flex-col items-center justify-center bg-gradient-to-b from-slate-950 via-blue-950 to-slate-950 p-6 text-center cursor-pointer">
        <style>{CUSTOM_CSS}</style>
        <svg viewBox="0 0 200 120" className="w-56 mb-4 drop-shadow-[0_0_24px_rgba(56,189,248,0.7)]"><path d="M100 72 L20 20 L50 62 L100 92 L150 62 L180 20 Z" fill="#f59e0b" /><polygon points="100,40 114,68 100,96 86,68" fill="#ef4444" /></svg>
        <h1 className="text-3xl font-black tracking-widest text-transparent bg-clip-text bg-gradient-to-r from-sky-400 via-white to-amber-400">GCG SIMULATOR</h1>
        <p className="text-xs text-sky-300 mt-2 tracking-widest">GUNDAM × POKEMON CROSSOVER</p>
        <div className="mt-10 px-6 py-3 rounded-full bg-sky-500/20 border border-sky-400 text-sky-200 font-bold animate-pulse">▶ TAP TO LAUNCH</div>
      </div>
    );
  }

  return (
    <div className="min-h-full bg-slate-950 text-white pb-20 relative overflow-x-hidden">
      <style>{CUSTOM_CSS}</style>
      {zoneHit === 'TOP' && <div className="fixed top-0 inset-x-0 h-1/2 bg-gradient-to-b from-red-600/55 to-transparent pointer-events-none z-40 anim-zone-hit" />}
      {zoneHit === 'BOTTOM' && <div className="fixed bottom-0 inset-x-0 h-1/2 bg-gradient-to-t from-red-600/55 to-transparent pointer-events-none z-40 anim-zone-hit" />}
      {toast && <div className="fixed top-3 left-1/2 -translate-x-1/2 z-50 bg-amber-500 text-slate-950 font-bold px-4 py-2 rounded-full shadow-lg text-xs whitespace-nowrap">{toast}</div>}

      {/* 追加：召喚投影＆戦闘カットイン */}
      {summonFx && <SummonProjectionOverlay key={summonFx.key} card={summonFx} />}
      {battleCutin && <BattleCutinOverlay key={battleCutin.key} fx={battleCutin} />}

      {screen !== 'BATTLE' && (
        <div className="flex items-center justify-between px-4 py-3 bg-slate-900 border-b border-slate-800 sticky top-0 z-30">
          <button onClick={handleLogoTap} className="font-black text-sky-400 tracking-wider select-none">GCG SIM {isOwner && <span className="text-amber-400 text-xs">👑</span>}</button>
          <div className="flex items-center gap-1.5">
            <button onClick={toggleBgm} className={`text-[10px] px-2 py-1 rounded font-bold ${bgmOn ? 'bg-sky-600' : 'bg-slate-800 text-slate-400'}`}>🎵 {bgmOn ? 'ON' : 'OFF'}</button>
            <button onClick={() => setVoiceOn(!voiceOn)} className={`text-[10px] px-2 py-1 rounded font-bold ${voiceOn ? 'bg-emerald-600' : 'bg-slate-800 text-slate-400'}`}>🗣️ {voiceOn ? 'ON' : 'OFF'}</button>
            <span className="bg-amber-500/20 border border-amber-400/50 text-amber-300 px-2.5 py-1 rounded-full text-xs font-bold">💰 {save.gp}</span>
            {isOwner && <button onClick={() => updateSave({ ...save, gp: save.gp + 1500 })} className="text-[10px] bg-amber-500 text-slate-950 px-2 py-1 rounded font-black">+1500</button>}
          </div>
        </div>
      )}

      {screen === 'HOME' && (
        <div className="p-4 max-w-md mx-auto space-y-4">
          <div className="bg-slate-900 p-4 rounded-xl border border-slate-800 space-y-3">
            <label className="text-xs text-slate-400 block">自分の使用デッキ</label>
            <select value={myDeckId} onChange={(e) => setMyDeckId(e.target.value)} className="w-full bg-slate-800 p-2.5 rounded-lg font-bold text-sm">
              {allDecks.map((d) => <option key={d.id} value={d.id}>{d.name}</option>)}
            </select>
            <label className="text-xs text-slate-400 block">CPUのデッキ</label>
            <select value={cpuDeckId} onChange={(e) => setCpuDeckId(e.target.value)} className="w-full bg-slate-800 p-2.5 rounded-lg font-bold text-sm">
              {allDecks.map((d) => <option key={d.id} value={d.id}>{d.name}</option>)}
            </select>
          </div>
          <button onClick={startCpuBattle} className="w-full py-4 rounded-xl bg-gradient-to-r from-sky-600 to-blue-600 font-black text-lg shadow-lg">⚔️ CPU対戦スタート</button>
          <button onClick={() => { ensureFirebase(); setScreen('LOBBY'); }} className="w-full py-3.5 rounded-xl bg-gradient-to-r from-emerald-600 to-teal-600 font-bold">🌐 オンライン対戦・フレンド ({waitingList.length}人待機中)</button>
          <div className="grid grid-cols-3 gap-2">
            <button onClick={() => { setPackCards([]); setFlippedIdx({}); setScreen('PACK'); }} className="py-3.5 rounded-xl bg-gradient-to-br from-amber-500 to-orange-600 font-bold text-slate-950 shadow text-xs">
              🎁 パック {(save.bonusTickets || 0) > 0 && <span className="ml-0.5 px-1 py-0.5 rounded bg-slate-950 text-amber-300 text-[9px]">👑{save.bonusTickets}</span>}
            </button>
            <button onClick={() => setScreen('DECK')} className="py-3.5 rounded-xl bg-gradient-to-br from-indigo-600 to-purple-600 font-bold shadow text-xs">🃏 デッキ</button>
            <button onClick={() => { playSE('click'); setManualTab('BASIC'); setShowManual(true); }} className="py-3.5 rounded-xl bg-gradient-to-br from-slate-700 to-slate-800 border border-sky-400/50 font-bold shadow text-xs text-sky-200">📖 説明書</button>
          </div>
          <div className="bg-slate-900 p-3.5 rounded-xl border border-slate-800 space-y-2">
            <div className="text-xs font-bold text-slate-300">🎁 ギフトコード / ボーナスチケット入力</div>
            <div className="flex gap-2">
              <input value={giftInput} onChange={(e) => setGiftInput(e.target.value)} placeholder="コードを入力..." className="flex-1 bg-slate-950 border border-slate-700 px-3 py-2 rounded-lg text-xs uppercase font-bold" />
              <button onClick={redeemGiftCode} className="bg-amber-500 text-slate-950 px-4 py-2 rounded-lg font-black text-xs">受取</button>
            </div>
          </div>
          {isOwner && (
            <div className="bg-slate-900 p-4 rounded-xl border-2 border-amber-500/60 space-y-3">
              <div className="flex items-center justify-between"><span className="text-xs font-black text-amber-400">👑 オーナー管理：配布コード発行</span><button onClick={disableOwner} className="text-[10px] text-slate-400 underline">解除</button></div>
              <div className="grid grid-cols-4 gap-1.5">{[500, 1500, 3000, 5000].map((amt) => <button key={amt} onClick={() => { setIssuedCode(generateGiftCode(amt)); playSE('click'); }} className="py-2 bg-slate-800 rounded-lg text-xs font-bold">+{amt}GP</button>)}</div>
              <button onClick={() => { setIssuedCode(generateBonusTicketCode()); playSE('rare'); }} className="w-full py-2.5 bg-gradient-to-r from-amber-400 to-pink-500 text-slate-950 rounded-lg text-xs font-black">
                👑 ボーナスパックチケット（1枚入）コード発行
              </button>
              {issuedCode && (
                <div className="bg-slate-950 p-3 rounded-lg text-center space-y-2">
                  <div className="text-sm font-black text-amber-300 select-all">{issuedCode}</div>
                  <button onClick={() => { navigator.clipboard?.writeText(issuedCode); showToast('コピーしました'); }} className="bg-sky-600 px-4 py-1.5 rounded-lg text-xs font-bold">コピー</button>
                </div>
              )}
            </div>
          )}
          {save.customDecks.length > 0 && (
            <div className="bg-slate-900 p-3 rounded-xl border border-slate-800 space-y-2">
              <div className="text-xs font-bold text-slate-400">作成済みオリジナルデッキ</div>
              {save.customDecks.map((d) => <div key={d.id} className="flex items-center justify-between bg-slate-800/70 px-3 py-2 rounded-lg text-xs"><span className="font-bold">{d.name}</span><button onClick={() => deleteCustomDeck(d.id)} className="text-rose-400 font-bold px-2">削除</button></div>)}
            </div>
          )}
        </div>
      )}

      {screen === 'DECK_SELECT' && roomData && (
        <div className="p-4 max-w-md mx-auto space-y-4">
          <div className="text-center space-y-1">
            <div className="text-xs font-black text-emerald-400 tracking-wider">ONLINE MATCH</div>
            <h2 className="text-xl font-black">🃏 デッキを選択してください</h2>
            <div className="text-[11px] text-slate-400">ルーム: <span className="text-amber-300 font-bold">{roomCode}</span></div>
          </div>

          <div className="grid grid-cols-2 gap-2">
            <div className={`p-3 rounded-xl border text-center ${roomData.p1Ready ? 'bg-emerald-950/60 border-emerald-400' : 'bg-slate-900 border-slate-700'}`}>
              <div className="text-[10px] text-slate-400">P1 ({roomData.hostName || 'Host'})</div>
              <div className="text-xs font-black mt-1">{roomData.p1Ready ? '✅ 準備OK' : '選択中...'}</div>
            </div>
            <div className={`p-3 rounded-xl border text-center ${roomData.p2Ready ? 'bg-emerald-950/60 border-emerald-400' : 'bg-slate-900 border-slate-700'}`}>
              <div className="text-[10px] text-slate-400">P2 ({roomData.guestName || 'Guest'})</div>
              <div className="text-xs font-black mt-1">{roomData.p2Ready ? '✅ 準備OK' : '選択中...'}</div>
            </div>
          </div>

          <div className="bg-slate-900 p-4 rounded-xl border border-slate-700 space-y-3">
            <label className="text-xs text-slate-400 block">この対戦で使うデッキ</label>
            <select
              value={selectedOnlineDeckId}
              disabled={onlineRole === 'P1' ? roomData.p1Ready : roomData.p2Ready}
              onChange={(e) => setSelectedOnlineDeckId(e.target.value)}
              className="w-full bg-slate-800 p-3 rounded-lg font-bold text-sm"
            >
              {allDecks.map((d) => <option key={d.id} value={d.id}>{d.name}</option>)}
            </select>
            <button
              onClick={confirmOnlineDeck}
              disabled={onlineRole === 'P1' ? roomData.p1Ready : roomData.p2Ready}
              className={`w-full py-3.5 rounded-xl font-black text-sm ${
                (onlineRole === 'P1' ? roomData.p1Ready : roomData.p2Ready)
                  ? 'bg-slate-700 text-slate-300'
                  : 'bg-gradient-to-r from-emerald-500 to-teal-500 text-slate-950'
              }`}
            >
              {(onlineRole === 'P1' ? roomData.p1Ready : roomData.p2Ready) ? '相手の準備完了を待っています...' : '✅ このデッキで決定！'}
            </button>
          </div>

          <button onClick={cancelDeckSelect} className="w-full py-2.5 rounded-xl bg-slate-800 text-xs font-bold text-rose-300">退出する</button>
        </div>
      )}

      {screen === 'PACK' && (
        <div className="p-4 max-w-md mx-auto space-y-4">
          <h2 className="font-black text-lg">🎁 ブースターパック選択</h2>
          <div className="p-4 rounded-xl bg-gradient-to-r from-amber-400 via-fuchsia-600 to-indigo-700 space-y-2 shadow-lg border border-amber-200/60">
            <div className="flex items-center justify-between">
              <div className="font-black text-sm">👑 オーナーボーナスパック（1枚入）</div>
              <span className="text-[11px] font-black bg-slate-950/75 px-2 py-0.5 rounded text-amber-300">所持: {save.bonusTickets || 0}枚</span>
            </div>
            <div className="text-[11px] opacity-95">別バージョン5枚限定収録（サトシ/ミュウツー/カビゴン/ギャラドス/カイリュー）</div>
            <div className="flex gap-2 pt-1">
              <button onClick={openBonusPack} className="flex-1 bg-slate-950 text-amber-300 py-2.5 rounded-lg font-black text-xs">チケット1枚で開封（1枚確定）</button>
              {isOwner && (
                <button onClick={() => { updateSave({ ...save, bonusTickets: (save.bonusTickets || 0) + 1 }); showToast('オーナー用チケットを+1しました'); }} className="bg-amber-300 text-slate-950 px-3 py-2.5 rounded-lg font-black text-xs">+1枚</button>
              )}
            </div>
          </div>
          <div className="space-y-3">
            {PACKS.map((p) => (
              <div key={p.id} className={`p-4 rounded-xl bg-gradient-to-r ${p.color} space-y-2 shadow-lg`}>
                <div className="font-black text-sm">{p.name}</div>
                <div className="text-[11px] opacity-90">{p.desc}</div>
                <div className="flex gap-2 pt-1">
                  <button onClick={() => openPack(p, 1)} className="flex-1 bg-slate-950/80 text-amber-300 py-2 rounded-lg font-bold text-xs">1パック ({p.cost} GP)</button>
                  <button onClick={() => openPack(p, 10)} className="flex-1 bg-amber-400 text-slate-950 py-2 rounded-lg font-black text-xs">10連 ({p.cost * 10} GP)</button>
                </div>
              </div>
            ))}
          </div>
          {packCards.length > 0 && (
            <div className="bg-slate-900 p-3 rounded-xl border border-slate-700 space-y-3">
              <div className="flex items-center justify-between"><span className="text-xs font-bold text-amber-300">タップでめくる／長押しで詳細！</span><button onClick={flipAllCards} className="bg-sky-600 px-3 py-1 rounded-lg text-xs font-bold">すべてめくる</button></div>
              <div className={`grid ${packCards.length === 1 ? 'grid-cols-1 max-w-[160px] mx-auto' : 'grid-cols-3'} gap-2`}>
                {packCards.map((c, i) => (
                  <PackCardTile key={i} card={c} isFlipped={!!flippedIdx[i]} ownedCount={save.inventory[c.id] || 0} onFlip={() => flipCard(i, c.rarity)} onInspect={(card) => { playSE('click'); setInspectCard(card); }} />
                ))}
              </div>
            </div>
          )}
        </div>
      )}

      {screen === 'DECK' && (
        <div className="p-4 max-w-md mx-auto space-y-3">
          <div className="flex items-center justify-between">
            <h2 className="font-black">🃏 デッキ構築 ({totalEditCount}/50)</h2>
            <button onClick={saveCustomDeck} className="bg-emerald-500 text-slate-950 font-bold px-3 py-1.5 rounded-lg text-xs">保存する</button>
          </div>
          <div className="grid grid-cols-2 gap-2">
            <button onClick={() => switchDeckFranchise('GUNDAM')} className={`py-2 rounded-xl text-xs font-black border ${editFranchise === 'GUNDAM' ? 'bg-sky-600 border-sky-300' : 'bg-slate-900 border-slate-700 text-slate-400'}`}>🤖 ガンダム系のみ</button>
            <button onClick={() => switchDeckFranchise('POKEMON')} className={`py-2 rounded-xl text-xs font-black border ${editFranchise === 'POKEMON' ? 'bg-amber-500 text-slate-950 border-amber-300' : 'bg-slate-900 border-slate-700 text-slate-400'}`}>🔴 ポケモン系のみ</button>
          </div>
          <input value={editName} onChange={(e) => setEditName(e.target.value)} className="w-full bg-slate-900 border border-slate-700 p-2 rounded-lg text-sm" placeholder="デッキ名" />
          <div className="flex gap-1.5">
            {['ALL', 'BLUE', 'GREEN', 'WHITE', 'RED'].map((col) => (
              <button key={col} onClick={() => setColorFilter(col)} className={`flex-1 py-1.5 rounded-lg text-[11px] font-bold ${colorFilter === col ? 'bg-sky-500 text-slate-950' : 'bg-slate-900 text-slate-400 border border-slate-800'}`}>{col === 'ALL' ? '全て' : col}</button>
            ))}
          </div>
          <div className="space-y-2 max-h-[55vh] overflow-y-auto">
            {Object.values(CARDS).filter((c) => c.franchise === editFranchise && (colorFilter === 'ALL' || c.color === colorFilter)).map((c) => {
              const owned = save.inventory[c.id] || 0;
              const inDeck = editCards[c.id] || 0;
              return (
                <DeckCardRow key={c.id} card={c} owned={owned} inDeck={inDeck} onDec={() => setEditCards({ ...editCards, [c.id]: Math.max(0, inDeck - 1) })} onInc={() => setEditCards({ ...editCards, [c.id]: Math.min(4, owned, inDeck + 1) })} onInspect={(card) => { playSE('click'); setInspectCard(card); }} />
              );
            })}
          </div>
        </div>
      )}

      {screen === 'LOBBY' && (
        <div className="p-4 max-w-md mx-auto space-y-4">
          <div className="text-xs bg-slate-900 p-3 rounded-lg border border-slate-800 flex justify-between items-center">
            <span>通信状態: <span className="text-emerald-400 font-bold">{fb.status}</span></span>
            <span className="text-amber-300 font-black">ID: {save.playerId}</span>
          </div>

          <div className="bg-slate-900 p-3.5 rounded-xl border border-slate-800 space-y-2">
            <div className="text-xs font-bold text-slate-300">👤 プレイヤー名</div>
            <input value={save.playerName} onChange={(e) => updateSave({ ...save, playerName: e.target.value })} maxLength={12} className="w-full bg-slate-950 border border-slate-700 px-3 py-2 rounded-lg text-xs font-bold" />
          </div>

          <div className="bg-slate-900 p-3.5 rounded-xl border-2 border-emerald-500/50 space-y-2.5">
            <div className="text-xs font-black text-emerald-400">🔍 フレンド検索・相互登録</div>
            <div className="flex gap-2">
              <input value={friendSearchId} onChange={(e) => setFriendSearchId(e.target.value)} maxLength={6} placeholder="相手の6桁ID" className="flex-1 bg-slate-950 border border-slate-700 px-3 py-2 rounded-lg text-xs uppercase font-bold" />
              <button onClick={searchFriendById} className="bg-emerald-500 text-slate-950 px-4 py-2 rounded-lg font-black text-xs">検索</button>
            </div>
            {friendSearchMsg && <div className="text-[11px] text-amber-300">{friendSearchMsg}</div>}
            {foundPlayer && (
              <div className="flex items-center justify-between bg-slate-950 p-2.5 rounded-lg border border-emerald-400/60">
                <div><div className="text-xs font-bold">{foundPlayer.name}</div><div className="text-[10px] text-slate-400">ID: {foundPlayer.id}</div></div>
                <button onClick={() => sendFriendRequest(foundPlayer)} className="bg-emerald-500 text-slate-950 px-3 py-1.5 rounded-lg text-xs font-black">申請を送る</button>
              </div>
            )}
          </div>

          <div className="bg-slate-900 p-3.5 rounded-xl border border-slate-800 space-y-2">
            <div className="text-xs font-black text-sky-300">🤝 フレンド一覧（{save.friends.length}人）</div>
            {save.friends.length === 0 ? (
              <div className="text-[11px] text-slate-500 text-center py-2">まだフレンドがいません</div>
            ) : save.friends.map((f) => (
              <div key={f.id} className="flex items-center justify-between bg-slate-950 px-3 py-2 rounded-lg border border-slate-800">
                <div><div className="text-xs font-bold">{f.name}</div><div className="text-[10px] text-slate-400">ID: {f.id}</div></div>
                <div className="flex gap-1.5">
                  <button onClick={() => inviteTargetPlayer(f.id, f.name)} className="bg-sky-500 text-slate-950 px-2.5 py-1.5 rounded-lg text-[11px] font-black">⚔️ 申込</button>
                  <button onClick={() => removeFriend(f.id)} className="bg-slate-800 text-rose-300 px-2 py-1.5 rounded-lg text-[11px]">削除</button>
                </div>
              </div>
            ))}
          </div>

          <div className="bg-slate-900 p-3.5 rounded-xl border-2 border-sky-500/60 space-y-3">
            <div className="flex items-center justify-between"><div className="text-xs font-black text-sky-400">🛋️ オンライン待機所（{waitingList.length}人）</div>{isWaiting ? <button onClick={leaveWaitingRoom} className="bg-rose-600 px-3 py-1.5 rounded-lg text-[11px] font-black">出る</button> : <button onClick={enterWaitingRoom} className="bg-sky-500 text-slate-950 px-3 py-1.5 rounded-lg text-[11px] font-black">入る</button>}</div>
            {waitingList.length === 0 ? <div className="text-[11px] text-slate-500 text-center py-2">待機中のプレイヤーはいません</div> : waitingList.map((p) => (
              <div key={p.id} className="flex items-center justify-between bg-slate-950 px-3 py-2 rounded-lg border border-slate-800">
                <div><div className="text-xs font-bold">{p.name}</div><div className="text-[10px] text-slate-400">{p.deckName}</div></div>
                {p.playerId !== save.playerId && <button onClick={() => inviteTargetPlayer(p.playerId, p.name)} className="bg-emerald-500 text-slate-950 px-3 py-1.5 rounded-lg text-xs font-black">⚔️ 申込</button>}
              </div>
            ))}
          </div>

          <div className="bg-slate-900 p-3.5 rounded-xl border border-slate-800 space-y-3">
            <button onClick={createRoom} className="w-full py-3 rounded-xl bg-sky-600 font-bold text-sm">ルームを作成する</button>
            {roomCode && <div className="bg-slate-950 p-3 rounded-xl text-center"><div className="text-2xl font-black text-amber-400">{roomCode}</div></div>}
            <div className="flex gap-2">
              <input value={joinInput} onChange={(e) => setJoinInput(e.target.value)} maxLength={6} placeholder="6桁コード" className="flex-1 bg-slate-950 border border-slate-700 p-2.5 rounded-xl uppercase font-bold text-sm" />
              <button onClick={() => joinRoomByCode(joinInput)} className="bg-emerald-600 px-4 rounded-xl font-bold text-sm">参加</button>
            </div>
          </div>
          {lobbyMsg && <div className="text-xs text-amber-300 bg-slate-900 p-3 rounded-lg">{lobbyMsg}</div>}
        </div>
      )}

      {screen === 'BATTLE' && game && (
        <div className="p-2 max-w-md mx-auto flex flex-col gap-2">
          <div className={`flex items-center justify-between bg-slate-900 px-3 py-2 rounded-xl border border-rose-500/40 ${zoneHit === 'TOP' ? 'anim-zone-hit border-red-500' : ''}`}>
            <span className="text-xs font-bold text-rose-400">ENEMY</span>
            <div className="flex gap-2.5 text-xs font-black"><span>🛡️ {game[oppKey].shields}</span><span>Lv.{game[oppKey].lv}</span><span>⚡ {game[oppKey].res}/{game[oppKey].maxRes}</span></div>
            <div className="flex items-center gap-1">
              <button onClick={() => { playSE('click'); setManualTab('BATTLE'); setShowManual(true); }} className="text-[10px] bg-slate-800 border border-sky-400/50 text-sky-200 px-1.5 py-1 rounded font-bold" aria-label="説明書を開く">📖</button>
              <button onClick={toggleBgm} className="text-[10px] bg-slate-800 px-1.5 py-1 rounded">{bgmOn ? '🎵' : '🔇'}</button>
            </div>
          </div>

          {selectedAttacker !== null && (
            <div className="flex gap-1.5">
              <button onClick={() => attackTarget(game[oppKey].base ? 'BASE' : 'SHIELD')} className={`flex-1 py-2 rounded-lg font-black text-xs animate-pulse ${game[oppKey].base ? 'bg-indigo-500 text-white' : game[oppKey].shields <= 0 ? 'bg-amber-400 text-slate-950' : 'bg-rose-600 text-white'}`}>
                {game[oppKey].base ? `🏰 敵ベースへ攻撃 (HP${game[oppKey].base.curHp})` : game[oppKey].shields <= 0 ? '💥 トドメの一撃！' : '🎯 シールド攻撃！'}
              </button>
              {game[myKey].field[selectedAttacker]?.franchise === 'POKEMON' && (() => {
                const u = game[myKey].field[selectedAttacker];
                const canEvo = hasEvolutionRemaining(u);
                return (
                  <button onClick={() => giveEnergy(selectedAttacker)} className="px-3 py-2 rounded-lg font-black text-xs bg-yellow-400 text-slate-950">
                    {canEvo ? '⚡ エネ付与(1C)✨' : '⚡ エネ付与(AP+0.5)'}
                  </button>
                );
              })()}
            </div>
          )}

          <div className="battle-perspective relative">
            <div className="battle-field-tilt rounded-2xl border border-sky-500/35 p-2 space-y-2 shadow-[0_18px_40px_rgba(0,0,0,0.75)] relative overflow-hidden">
              {attackFx && (
                <svg key={attackFx.key} viewBox="0 0 300 260" className="absolute inset-0 w-full h-full pointer-events-none z-30">
                  {(() => {
                    const x = [52, 150, 248][attackFx.lane] || 150;
                    const y1 = attackFx.dir === 'up' ? 230 : 28; const y2 = attackFx.dir === 'up' ? 28 : 230;
                    if (attackFx.weapon === 'saber') return <g><path d={`M ${x - 36} ${y1} Q ${x + 36} ${(y1 + y2) / 2} ${x - 10} ${y2}`} fill="none" stroke="#f43f5e" strokeWidth="14" className="anim-beam" /><path d={`M ${x - 36} ${y1} Q ${x + 36} ${(y1 + y2) / 2} ${x - 10} ${y2}`} fill="none" stroke="#fff" strokeWidth="4" className="anim-beam" /></g>;
                    if (attackFx.weapon === 'vulcan') return [-14, 0, 14].map((dx, i) => <line key={i} x1={x + dx} y1={y1} x2={x + dx * 1.4} y2={y2} stroke="#facc15" strokeWidth="5" strokeDasharray="10 8" className="anim-beam" />);
                    return <g><line x1={x} y1={y1} x2={x} y2={y2} stroke="#38bdf8" strokeWidth="12" className="anim-beam" /><line x1={x} y1={y1} x2={x} y2={y2} stroke="#fff" strokeWidth="4" className="anim-beam" /></g>;
                  })()}
                </svg>
              )}

              <div onClick={() => (selectedAttacker !== null && game[oppKey].base) ? attackTarget('BASE') : game[oppKey].base && setInspectCard(game[oppKey].base)} className={`px-2.5 py-1.5 rounded-lg border text-[10px] flex items-center justify-between ${game[oppKey].base ? 'bg-rose-950/70 border-rose-400 cursor-pointer' : 'bg-slate-950/40 border-slate-800/70 text-slate-500'}`}>
                <span className="font-bold">🏰 ENEMY BASE</span>
                {game[oppKey].base ? <span className="font-black text-rose-200">{game[oppKey].base.name} (HP {game[oppKey].base.curHp})</span> : <span>なし</span>}
              </div>

              <div className="grid grid-cols-3 gap-1.5 min-h-[100px]">
                {game[oppKey].field.map((u, idx) => (
                  <BattlefieldCard key={u.uid} unit={u} isMine={false} canAttackNow={false} isSelected={false} isHit={hitUids.includes(u.uid)} isExploding={explodingUids.includes(u.uid)} isShielded={shieldedUids.includes(u.uid)} isLrSpawn={lrSpawnUid === u.uid} isTargetable={selectedAttacker !== null} onClick={() => selectedAttacker !== null && attackTarget(idx)} onInspect={(card) => { playSE('click'); setInspectCard(card); }} />
                ))}
              </div>

              <div className="bg-slate-950/85 py-1.5 px-3 rounded-lg border border-sky-500/30 space-y-0.5 text-center">
                {speechText && <div className="text-[11px] font-bold text-amber-300 truncate">💬 「{speechText}」</div>}
                <div className="text-[10px] text-sky-300 truncate">{game.log}</div>
              </div>

              <div className="grid grid-cols-3 gap-1.5 min-h-[100px]">
                {game[myKey].field.map((u, idx) => {
                  const ready = isMyTurn && canUnitAttack(u);
                  return (
                    <BattlefieldCard key={u.uid} unit={u} isMine={true} canAttackNow={ready} isSelected={selectedAttacker === idx} isHit={hitUids.includes(u.uid)} isExploding={explodingUids.includes(u.uid)} isShielded={shieldedUids.includes(u.uid)} isLrSpawn={lrSpawnUid === u.uid} isTargetable={false} onClick={() => setSelectedAttacker(selectedAttacker === idx ? null : idx)} onInspect={(card) => { playSE('click'); setInspectCard(card); }} />
                  );
                })}
              </div>

              <div onClick={() => game[myKey].base && setInspectCard(game[myKey].base)} className={`px-2.5 py-1.5 rounded-lg border text-[10px] flex items-center justify-between ${game[myKey].base ? 'bg-sky-950/70 border-sky-400 cursor-pointer' : 'bg-slate-950/40 border-slate-800/70 text-slate-500'}`}>
                <span className="font-bold">🏰 MY BASE</span>
                {game[myKey].base ? <span className="font-black text-sky-200">{game[myKey].base.name} (HP {game[myKey].base.curHp})</span> : <span>なし</span>}
              </div>
            </div>
          </div>

          <div className="grid grid-cols-3 gap-2 bg-slate-900 p-2.5 rounded-xl border border-sky-500/50 text-center">
            <div><div className="text-[10px] text-slate-400">SHIELD</div><div className="text-xl font-black text-sky-400">{game[myKey].shields}</div></div>
            <div><div className="text-[10px] text-slate-400">LEVEL</div><div className="text-xl font-black text-amber-400">Lv.{game[myKey].lv}</div></div>
            <div><div className="text-[10px] text-slate-400">RESOURCE</div><div className="text-xl font-black text-emerald-400">{game[myKey].res}/{game[myKey].maxRes}</div></div>
          </div>

          <button disabled={!isMyTurn} onClick={endTurn} className={`w-full py-3 rounded-xl font-black ${isMyTurn ? 'bg-amber-500 text-slate-950' : 'bg-slate-800 text-slate-500'}`}>
            {game.winner ? (game.winner === myKey ? '🏆 VICTORY!' : '💀 DEFEAT...') : isMyTurn ? 'ターン終了 ▶' : '相手のターン中...'}
          </button>

          <div className="flex gap-2 overflow-x-auto pb-2">
            {game[myKey].hand.map((c, idx) => {
              const canPlay = isMyTurn && c.lv <= game[myKey].lv && c.cost <= game[myKey].res;
              return <BattleHandCard key={c.uid} card={c} canPlay={canPlay} onPlay={() => playCard(idx)} onInspect={(card) => { playSE('click'); setInspectCard(card); }} />;
            })}
          </div>
        </div>
      )}

      {screen !== 'OP' && (
        <div className="fixed bottom-0 inset-x-0 z-30 bg-slate-900/95 backdrop-blur border-t border-slate-800 px-3 py-2">
          <div className="max-w-md mx-auto flex gap-2">
            <button onClick={() => { if (isWaiting) leaveWaitingRoom(); setPendingTargetAction(null); setSelectedAttacker(null); setScreen('HOME'); }} className="flex-1 py-2.5 rounded-xl bg-slate-800 border border-slate-700 font-bold text-xs text-sky-300">← 戻る（ホーム）</button>
          </div>
        </div>
      )}

      {pendingTargetAction && game && (
        <div className="fixed inset-0 bg-black/85 z-50 flex items-center justify-center p-5">
          <div className="bg-slate-900 border-2 border-amber-400 p-4 rounded-2xl max-w-xs w-full space-y-3">
            <div className="text-center"><div className="text-xs font-black text-amber-400">{pendingTargetAction.mode === 'PILOT' ? '👨‍✈️ 搭乗先を選択' : '🎯 対象を選択'}</div><div className="text-sm font-bold mt-1">{pendingTargetAction.card.name}</div></div>
            <div className="space-y-2 max-h-60 overflow-y-auto">
              {pendingTargetAction.mode === 'PILOT' && game[myKey].field.map((u, idx) => {
                const isLink = isPilotLink(pendingTargetAction.card, u);
                return (
                  <button key={u.uid} onClick={() => confirmTargetAction('UNIT', idx)} className={`w-full p-2.5 rounded-xl border text-left flex items-center justify-between ${isLink ? 'bg-amber-500/20 border-amber-400' : 'bg-slate-950 border-slate-700'}`}>
                    <div><div className="text-xs font-bold">{u.name}</div><div className="text-[10px] text-slate-400">AP {u.curAp} / HP {u.curHp}</div></div>
                    {isLink && <span className="text-[10px] font-black bg-amber-400 text-slate-950 px-2 py-0.5 rounded">⚡リンク即行動</span>}
                  </button>
                );
              })}
              {pendingTargetAction.mode === 'CMD_DMG' && (
                <>
                  {game[oppKey].base && <button onClick={() => confirmTargetAction('BASE', 0)} className="w-full p-2.5 rounded-xl border border-indigo-400 bg-indigo-950/60 text-left flex items-center justify-between"><span className="text-xs font-bold">🏰 {game[oppKey].base.name}</span><span className="text-[10px]">HP {game[oppKey].base.curHp}</span></button>}
                  {game[oppKey].field.map((u, idx) => <button key={u.uid} onClick={() => confirmTargetAction('UNIT', idx)} className="w-full p-2.5 rounded-xl border border-rose-500/60 bg-slate-950 text-left flex items-center justify-between"><span className="text-xs font-bold">{u.name}</span><span className="text-[10px]">AP {u.curAp} / HP {u.curHp}</span></button>)}
                </>
              )}
            </div>
            <button onClick={() => setPendingTargetAction(null)} className="w-full py-2 bg-slate-800 rounded-xl text-xs font-bold">キャンセル</button>
          </div>
        </div>
      )}

      {incomingFriendReq && (
        <div className="fixed inset-0 bg-black/80 z-50 flex items-center justify-center p-6">
          <div className="bg-slate-900 border-2 border-sky-400 p-5 rounded-2xl max-w-xs w-full space-y-3 text-center">
            <div className="text-xs font-black text-sky-400">🤝 フレンド申請</div>
            <div className="text-base font-black">{incomingFriendReq.fromName} さんからフレンド申請が届きました！</div>
            <div className="text-[11px] text-slate-400">ID: {incomingFriendReq.fromId}</div>
            <div className="flex gap-2">
              <button onClick={declineFriendRequest} className="flex-1 py-2.5 bg-slate-800 rounded-xl text-xs font-bold">断る</button>
              <button onClick={acceptFriendRequest} className="flex-1 py-2.5 bg-sky-500 text-slate-950 rounded-xl text-xs font-black">承認（相互）</button>
            </div>
          </div>
        </div>
      )}

      {incomingInvite && screen !== 'BATTLE' && screen !== 'DECK_SELECT' && (
        <div className="fixed inset-0 bg-black/80 z-50 flex items-center justify-center p-6">
          <div className="bg-slate-900 border-2 border-emerald-400 p-5 rounded-2xl max-w-xs w-full space-y-3 text-center">
            <div className="text-xs font-black text-emerald-400">📩 対戦申込</div>
            <div className="text-base font-black">{incomingInvite.fromName} さんから対戦申込！</div>
            <div className="text-[11px] text-slate-400">受けるとデッキ選択画面へ進みます</div>
            <div className="flex gap-2"><button onClick={declineInvite} className="flex-1 py-2.5 bg-slate-800 rounded-xl text-xs font-bold">辞退</button><button onClick={acceptInvite} className="flex-1 py-2.5 bg-emerald-500 text-slate-950 rounded-xl text-xs font-black">⚔️ 受けて選択へ</button></div>
          </div>
        </div>
      )}

      {showPinModal && (
        <div className="fixed inset-0 bg-black/80 z-50 flex items-center justify-center p-6">
          <div className="bg-slate-900 border border-amber-400 p-5 rounded-2xl max-w-xs w-full space-y-3 text-center">
            <div className="text-sm font-black text-amber-400">👑 OWNER ACCESS</div>
            <input type="password" inputMode="numeric" maxLength={4} value={pinInput} onChange={(e) => setPinInput(e.target.value)} placeholder="4桁PIN" className="w-full bg-slate-950 border border-slate-700 p-3 rounded-xl text-center text-xl tracking-[0.5em] font-black" />
            <div className="flex gap-2"><button onClick={() => setShowPinModal(false)} className="flex-1 py-2.5 bg-slate-800 rounded-xl text-xs font-bold">閉じる</button><button onClick={submitPin} className="flex-1 py-2.5 bg-amber-500 text-slate-950 rounded-xl text-xs font-black">認証</button></div>
          </div>
        </div>
      )}

      {pendingBlock && (
        <div className="fixed inset-0 bg-black/80 z-50 flex items-center justify-center p-5">
          <div className="bg-slate-900 border-2 border-amber-400 p-5 rounded-2xl max-w-xs w-full space-y-3 text-center">
            <div className="text-xs font-black text-amber-400">🛡️ BLOCKER</div>
            <div className="text-sm font-bold">{pendingBlock.attackerName} の攻撃！</div>
            <div className="space-y-2">
              {pendingBlock.blockers.map(({ u, i }) => <button key={u.uid} onClick={() => resolveBlock(i)} className="w-full py-2.5 bg-sky-600 rounded-xl font-bold text-xs">🛡️ {u.name} でブロック</button>)}
              <button onClick={() => resolveBlock(null)} className="w-full py-2.5 bg-slate-800 rounded-xl font-bold text-xs">受け入れる</button>
            </div>
          </div>
        </div>
      )}

      {showManual && (
        <div onClick={() => setShowManual(false)} className="fixed inset-0 bg-black/85 z-50 flex items-center justify-center p-4">
          <div onClick={(e) => e.stopPropagation()} className="bg-slate-900 border-2 border-sky-400 rounded-2xl max-w-md w-full max-h-[82vh] flex flex-col overflow-hidden shadow-2xl">
            <div className="flex items-center justify-between px-4 py-3 bg-slate-950 border-b border-slate-800">
              <div className="font-black text-sm text-sky-300">📖 GCG SIMULATOR 説明書</div>
              <button onClick={() => setShowManual(false)} className="text-xs bg-slate-800 px-2.5 py-1 rounded-lg font-bold">閉じる</button>
            </div>
            <div className="grid grid-cols-2 gap-1.5 p-2.5 bg-slate-950/60 border-b border-slate-800 text-[11px] font-black">
              <button onClick={() => setManualTab('BASIC')} className={`py-1.5 rounded-lg ${manualTab === 'BASIC' ? 'bg-sky-500 text-slate-950' : 'bg-slate-800 text-slate-300'}`}>基本・構築</button>
              <button onClick={() => setManualTab('BATTLE')} className={`py-1.5 rounded-lg ${manualTab === 'BATTLE' ? 'bg-sky-500 text-slate-950' : 'bg-slate-800 text-slate-300'}`}>進化・捕獲・操作</button>
            </div>
            <div className="p-4 overflow-y-auto space-y-3 text-xs leading-relaxed text-slate-200">
              {manualTab === 'BASIC' && (
                <>
                  <div className="bg-slate-950/80 p-3 rounded-xl border border-slate-800 space-y-1">
                    <div className="font-black text-amber-300">デッキ構築ルール</div>
                    <p>・50枚構築（同名カードは最大4枚まで）</p>
                    <p>・<strong>ガンダム系とポケモン系の混成は禁止</strong>です。</p>
                  </div>
                  <div className="bg-slate-950/80 p-3 rounded-xl border border-slate-800 space-y-1">
                    <div className="font-black text-sky-300">ターン進行と勝利条件</div>
                    <p>・初期シールド6枚（ベースがあればベース優先で被弾）。</p>
                    <p>・毎ターン Lv / 最大リソースが +1（最大10）され、1ドロー＆全機アンタップ。</p>
                    <p>・シールド0枚の状態でダイレクトアタックを通すと勝利。</p>
                  </div>
                </>
              )}
              {manualTab === 'BATTLE' && (
                <>
                  <div className="bg-slate-950/80 p-3 rounded-xl border border-slate-800 space-y-1">
                    <div className="font-black text-emerald-300">ポケモン進化＆エネ付与</div>
                    <p>・自軍ポケモンを選択し <strong>⚡ エネ付与(1C)</strong> でエネルギーを蓄積。</p>
                    <p>・<strong>✨進化</strong> マーク付きはエネ3で1進化、エネ7で2進化（イラストも自動切替）。</p>
                    <p>・進化できないポケモンはエネ付与ごとに <strong>AP +0.5</strong>。</p>
                  </div>
                  <div className="bg-slate-950/80 p-3 rounded-xl border border-slate-800 space-y-1">
                    <div className="font-black text-amber-300">リンク＆ボール捕獲</div>
                    <p>・パイロット搭乗時、対象と合致すると <strong>LINK</strong>（待機解除・即行動）。サトシ系は全ポケモン対象。</p>
                    <p>・ボール系コマンドで撃破した敵は空き枠（最大5体）へ捕獲配備。</p>
                  </div>
                  <div className="bg-slate-950/80 p-3 rounded-xl border border-slate-800 space-y-1">
                    <div className="font-black text-sky-300">操作のコツ</div>
                    <p>・ガチャ／デッキ構築／対戦中のカードは <strong>長押し（約0.45秒）</strong> で拡大アート・ステータス・効果・リンク対象を確認できます。</p>
                  </div>
                </>
              )}
            </div>
          </div>
        </div>
      )}

      {inspectCard && (
        <div onClick={() => setInspectCard(null)} className="fixed inset-0 bg-black/85 z-50 flex items-center justify-center p-5">
          <div onClick={(e) => e.stopPropagation()} className="bg-slate-900 border-2 border-sky-500 rounded-2xl max-w-sm w-full overflow-hidden shadow-2xl">
            <div className="h-56 w-full bg-slate-950 border-b border-slate-800">
              <CardArt id={inspectCard.artId || inspectCard.id} art={inspectCard.art} color={inspectCard.color} />
            </div>
            <div className="p-4 space-y-2.5">
              <div className="flex items-start justify-between gap-2">
                <div className="text-lg font-black leading-tight">{inspectCard.name}</div>
                <span className="text-[10px] font-black px-2 py-0.5 rounded bg-amber-400 text-slate-950 shrink-0">
                  {inspectCard.bonusOnly ? 'SP' : inspectCard.rarity === 'C' ? 'N' : inspectCard.rarity}
                </span>
              </div>
              <div className="grid grid-cols-2 gap-1.5 text-[11px] bg-slate-950 p-2.5 rounded-xl border border-slate-800">
                <div><span className="text-slate-400">Lv / Cost:</span> <span className="font-bold text-amber-300">Lv.{inspectCard.lv} / C.{inspectCard.cost}</span></div>
                <div>
                  <span className="text-slate-400">ステータス:</span>{' '}
                  <span className="font-bold text-sky-300">
                    {inspectCard.type === 'UNIT'
                      ? `AP ${inspectCard.curAp ?? inspectCard.ap} / HP ${inspectCard.curHp ?? inspectCard.hp}`
                      : inspectCard.type === 'BASE'
                      ? `HP ${inspectCard.curHp ?? inspectCard.hp}`
                      : `${inspectCard.type}`}
                  </span>
                </div>
                <div className="col-span-2">
                  <span className="text-slate-400">リンク対象:</span>{' '}
                  <span className="font-bold text-emerald-300">{getLinkSummary(inspectCard)}</span>
                </div>
              </div>
              <div className="space-y-1">
                <div className="text-[10px] font-bold text-slate-400">効果</div>
                <p className="text-xs text-slate-100 leading-relaxed bg-slate-950/70 p-2.5 rounded-xl border border-slate-800/80">
                  {inspectCard.text}
                </p>
              </div>
              <button onClick={() => setInspectCard(null)} className="w-full py-2.5 bg-sky-600 rounded-xl text-xs font-black">閉じる</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

createRoot(document.getElementById('root')).render(<App />);
