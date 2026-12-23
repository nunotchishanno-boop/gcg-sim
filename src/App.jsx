import React, { useState, useEffect, useRef } from 'react';
import { createRoot } from 'react-dom/client';
import { doc, setDoc, getDoc, onSnapshot, updateDoc } from 'firebase/firestore';
import { CARDS, PACKS, STARTER_DECKS, APP_ID, initFirebase, loadSaveData, persistSaveData, rollPack } from './data';

// --- 軽量シンセSE & 日本語ボイス ---
let audioCtx = null;
const getCtx = () => {
  if (!audioCtx && typeof window !== 'undefined') {
    const AC = window.AudioContext || window.webkitAudioContext;
    if (AC) audioCtx = new AC();
  }
  if (audioCtx && audioCtx.state === 'suspended') audioCtx.resume();
  return audioCtx;
};

const playSE = (type) => {
  try {
    const ctx = getCtx();
    if (!ctx) return;
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.connect(gain);
    gain.connect(ctx.destination);
    if (type === 'beam') {
      osc.type = 'sawtooth';
      osc.frequency.setValueAtTime(1100, now);
      osc.frequency.exponentialRampToValueAtTime(140, now + 0.22);
      gain.gain.setValueAtTime(0.18, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.24);
      osc.start(now); osc.stop(now + 0.25);
    } else if (type === 'rare') {
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(523, now);
      osc.frequency.setValueAtTime(659, now + 0.08);
      osc.frequency.setValueAtTime(784, now + 0.16);
      osc.frequency.setValueAtTime(1046, now + 0.24);
      gain.gain.setValueAtTime(0.2, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.55);
      osc.start(now); osc.stop(now + 0.56);
    } else {
      osc.type = 'sine';
      osc.frequency.setValueAtTime(440, now);
      osc.frequency.exponentialRampToValueAtTime(880, now + 0.12);
      gain.gain.setValueAtTime(0.12, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.14);
      osc.start(now); osc.stop(now + 0.15);
    }
  } catch {}
};

const speak = (text) => {
  try {
    if (!window.speechSynthesis) return;
    window.speechSynthesis.cancel();
    const u = new SpeechSynthesisUtterance(text);
    u.lang = 'ja-JP';
    u.rate = 1.15;
    window.speechSynthesis.speak(u);
  } catch {}
};

// --- 軽量SVGアート ---
const CardArt = ({ art, color }) => {
  const palette = { BLUE: '#38bdf8', GREEN: '#34d399', WHITE: '#f8fafc', RED: '#fb7185' }[color] || '#94a3b8';
  return (
    <svg viewBox="0 0 100 60" className="w-full h-full rounded bg-slate-900">
      <defs>
        <linearGradient id={`g-${art}-${color}`} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor={palette} stopOpacity="0.35" />
          <stop offset="100%" stopColor="#020617" />
        </linearGradient>
      </defs>
      <rect width="100" height="60" fill={`url(#g-${art}-${color})`} />
      {art === 'pilot' ? (
        <circle cx="50" cy="28" r="14" fill="none" stroke={palette} strokeWidth="3" />
      ) : art === 'cmd' ? (
        <polygon points="15,45 50,10 85,45" fill="none" stroke={palette} strokeWidth="3" />
      ) : (
        <g>
          <path d="M50 32 L18 14 L32 30 L50 40 L68 30 L82 14 Z" fill={palette} opacity="0.9" />
          <polygon points="50,18 57,30 50,42 43,30" fill="#ef4444" />
        </g>
      )}
    </svg>
  );
};

// --- 初期盤面生成 ---
const shuffle = (arr) => [...arr].sort(() => Math.random() - 0.5);
const makePlayer = (deckIds) => {
  const deck = shuffle(deckIds).map((id, idx) => ({ uid: `${id}_${idx}_${Math.random().toString(36).slice(2, 6)}`, ...CARDS[id] }));
  return {
    deck: deck.slice(11),
    hand: deck.slice(0, 5),
    shields: 6,
    maxRes: 1,
    res: 1,
    lv: 1,
    field: [],
  };
};

function App() {
  const [screen, setScreen] = useState('OP'); // OP | HOME | PACK | DECK | LOBBY | BATTLE
  const [save, setSave] = useState(loadSaveData);
  const [myDeckId, setMyDeckId] = useState(STARTER_DECKS[0].id);
  const [cpuDeckId, setCpuDeckId] = useState(STARTER_DECKS[1].id);

  // パック開封用
  const [packResult, setPackResult] = useState(null);

  // デッキビルダー用
  const [editName, setEditName] = useState('マイオリジナルデッキ');
  const [editCards, setEditCards] = useState({});

  // オンライン用
  const [fb, setFb] = useState({ db: null, uid: null, status: '未接続' });
  const [roomCode, setRoomCode] = useState('');
  const [joinInput, setJoinInput] = useState('');
  const [onlineRole, setOnlineRole] = useState(null); // P1 | P2 | null
  const [lobbyMsg, setLobbyMsg] = useState('');

  // バトル状態
  const [game, setGame] = useState(null);
  const [selectedAttacker, setSelectedAttacker] = useState(null);
  const [inspectCard, setInspectCard] = useState(null);
  const [toast, setToast] = useState('');
  const unsubRef = useRef(null);

  const showToast = (msg) => {
    setToast(msg);
    setTimeout(() => setToast(''), 2400);
  };

  const updateSave = (next) => {
    setSave(next);
    persistSaveData(next);
  };

  const allDecks = [...STARTER_DECKS, ...save.customDecks];
  const getDeckCards = (id) => (allDecks.find((d) => d.id === id) || STARTER_DECKS[0]).cards;

  // --- Firebase 接続 ---
  const ensureFirebase = async () => {
    const res = await initFirebase();
    setFb({ db: res.db, uid: res.uid, status: res.error ? `エラー: ${res.error}` : '接続完了' });
    return res;
  };

  // --- CPU戦開始 ---
  const startCpuBattle = () => {
    playSE('rare');
    speak('ミッション開始！');
    setOnlineRole(null);
    setGame({
      turn: 1,
      active: 'P1',
      winner: null,
      P1: makePlayer(getDeckCards(myDeckId)),
      P2: makePlayer(getDeckCards(cpuDeckId)),
      log: 'バトル開始！あなたのターンです。',
    });
    setScreen('BATTLE');
  };

  // --- オンラインルーム作成 ---
  const createRoom = async () => {
    const { db, uid, error } = await ensureFirebase();
    if (!db) return setLobbyMsg(error || 'Firebase未設定です');
    const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
    const code = Array.from({ length: 6 }, () => chars[Math.floor(Math.random() * chars.length)]).join('');
    const initState = {
      status: 'WAITING',
      hostUid: uid,
      turn: 1,
      active: 'P1',
      winner: null,
      P1: makePlayer(getDeckCards(myDeckId)),
      P2: null,
      log: '対戦相手の参加を待っています...',
    };
    await setDoc(doc(db, 'artifacts', APP_ID, 'public', 'data', 'rooms', code), initState);
    setRoomCode(code);
    setOnlineRole('P1');
    setLobbyMsg(`ルーム ${code} を作成しました！相手に伝えてください。`);
    subscribeRoom(db, code, 'P1');
  };

  // --- オンラインルーム参加 ---
  const joinRoom = async () => {
    const code = joinInput.trim().toUpperCase();
    if (code.length !== 6) return setLobbyMsg('6桁のコードを入力してください');
    const { db, uid, error } = await ensureFirebase();
    if (!db) return setLobbyMsg(error || 'Firebase未設定です');
    const ref = doc(db, 'artifacts', APP_ID, 'public', 'data', 'rooms', code);
    const snap = await getDoc(ref);
    if (!snap.exists()) return setLobbyMsg('ルームが見つかりません');
    await updateDoc(ref, {
      status: 'PLAYING',
      guestUid: uid,
      P2: makePlayer(getDeckCards(myDeckId)),
      log: 'オンライン対戦開始！P1のターンです。',
    });
    setRoomCode(code);
    setOnlineRole('P2');
    subscribeRoom(db, code, 'P2');
  };

  const subscribeRoom = (db, code, role) => {
    if (unsubRef.current) unsubRef.current();
    const ref = doc(db, 'artifacts', APP_ID, 'public', 'data', 'rooms', code);
    unsubRef.current = onSnapshot(ref, (snap) => {
      if (!snap.exists()) return;
      const data = snap.data();
      if (data.status === 'PLAYING') {
        setGame(data);
        setScreen('BATTLE');
      }
    });
  };

  const syncGame = async (nextGame) => {
    setGame(nextGame);
    if (nextGame.winner) {
      const iWon = (onlineRole || 'P1') === nextGame.winner;
      if (iWon) {
        const reward = onlineRole ? 500 : 300;
        updateSave({ ...save, gp: save.gp + reward });
        showToast(`勝利！ +${reward} GP 獲得！`);
      }
    }
    if (onlineRole && fb.db && roomCode) {
      await updateDoc(doc(fb.db, 'artifacts', APP_ID, 'public', 'data', 'rooms', roomCode), nextGame);
    }
  };

  // --- バトル操作 ---
  const myKey = onlineRole || 'P1';
  const oppKey = myKey === 'P1' ? 'P2' : 'P1';
  const isMyTurn = game && game.active === myKey && !game.winner;

  const playCard = (cardIdx) => {
    if (!isMyTurn) return;
    const g = structuredClone(game);
    const me = g[myKey];
    const opp = g[oppKey];
    const card = me.hand[cardIdx];
    if (card.lv > me.lv || card.cost > me.res) return showToast('Lvまたはリソース不足！');

    me.res -= card.cost;
    me.hand.splice(cardIdx, 1);
    playSE('click');

    if (card.type === 'UNIT') {
      me.field.push({ ...card, curHp: card.hp, curAp: card.ap, rested: false });
      if (card.effect === 'aoe1') opp.field.forEach((u) => (u.curHp -= 1));
      if (card.effect === 'aoe2') opp.field.forEach((u) => (u.curHp -= 2));
      if (card.effect === 'ping1' && opp.field[0]) opp.field[0].curHp -= 1;
      if (card.effect === 'heal1') me.shields = Math.min(6, me.shields + 1);
      opp.field = opp.field.filter((u) => u.curHp > 0);
      speak(`${card.name}、出撃！`);
    } else if (card.type === 'PILOT' && me.field.length > 0) {
      const target = me.field[me.field.length - 1];
      target.curAp += card.ap;
      target.curHp += card.hp;
      playSE('rare');
      speak('リンク成立！');
    } else if (card.type === 'CMD') {
      if (card.effect === 'dmg3' && opp.field[0]) opp.field[0].curHp -= 3;
      if (card.effect === 'draw2') {
        for (let i = 0; i < 2; i++) if (me.deck.length) me.hand.push(me.deck.shift());
      }
      if (card.effect === 'buffAll2') me.field.forEach((u) => (u.curAp += 2));
      opp.field = opp.field.filter((u) => u.curHp > 0);
    } else if (card.type === 'BASE') {
      if (me.deck.length) me.hand.push(me.deck.shift());
    }
    g.log = `${card.name} をプレイしました。`;
    syncGame(g);
  };

  const attackTarget = (targetIdx) => {
    if (!isMyTurn || selectedAttacker === null) return;
    const g = structuredClone(game);
    const me = g[myKey];
    const opp = g[oppKey];
    const atk = me.field[selectedAttacker];
    if (!atk || atk.rested) return;

    atk.rested = true;
    playSE('beam');
    if (atk.effect === 'atkBuff2') atk.curAp += 2;

    if (targetIdx === 'SHIELD') {
      opp.shields -= 1;
      g.log = `${atk.name} のダイレクトアタック！残りシールド ${Math.max(0, opp.shields)}`;
      if (opp.shields <= 0) {
        g.winner = myKey;
        speak('勝利！');
      }
    } else {
      const def = opp.field[targetIdx];
      def.curHp -= atk.curAp;
      if (!(atk.kw.includes('先制') && def.curHp <= 0)) {
        atk.curHp -= def.curAp;
      }
      g.log = `${atk.name} が ${def.name} に攻撃！`;
      me.field = me.field.filter((u) => u.curHp > 0);
      opp.field = opp.field.filter((u) => u.curHp > 0);
    }
    setSelectedAttacker(null);
    syncGame(g);
  };

  const endTurn = () => {
    if (!isMyTurn) return;
    const g = structuredClone(game);
    g.active = oppKey;
    g.turn += 1;
    const nextP = g[oppKey];
    nextP.maxRes = Math.min(10, nextP.maxRes + 1);
    nextP.res = nextP.maxRes;
    nextP.lv = Math.min(10, nextP.lv + 1);
    nextP.field.forEach((u) => (u.rested = false));
    if (nextP.deck.length) nextP.hand.push(nextP.deck.shift());
    g.log = `ターン ${g.turn} 開始`;
    syncGame(g);
  };

  // --- CPU自動行動 ---
  useEffect(() => {
    if (screen !== 'BATTLE' || onlineRole || !game || game.active !== 'P2' || game.winner) return;
    const timer = setTimeout(() => {
      const g = structuredClone(game);
      const cpu = g.P2;
      const pl = g.P1;
      // 出せるカードを1枚プレイ
      const playableIdx = cpu.hand.findIndex((c) => c.type === 'UNIT' && c.lv <= cpu.lv && c.cost <= cpu.res);
      if (playableIdx !== -1) {
        const c = cpu.hand.splice(playableIdx, 1)[0];
        cpu.res -= c.cost;
        cpu.field.push({ ...c, curHp: c.hp, curAp: c.ap, rested: false });
      }
      // 攻撃
      cpu.field.forEach((u) => {
        if (!u.rested && !g.winner) {
          u.rested = true;
          playSE('beam');
          pl.shields -= 1;
          if (pl.shields <= 0) g.winner = 'P2';
        }
      });
      if (!g.winner) {
        g.active = 'P1';
        g.turn += 1;
        pl.maxRes = Math.min(10, pl.maxRes + 1);
        pl.res = pl.maxRes;
        pl.lv = Math.min(10, pl.lv + 1);
        pl.field.forEach((u) => (u.rested = false));
        if (pl.deck.length) pl.hand.push(pl.deck.shift());
        g.log = 'あなたのターンです！';
      }
      setGame(g);
    }, 900);
    return () => clearTimeout(timer);
  }, [game, screen, onlineRole]);

  // --- パック開封処理 ---
  const openPack = (pack) => {
    if (save.gp < pack.cost) return showToast('GPが足りません！');
    const drawn = rollPack(pack.id);
    const nextInv = { ...save.inventory };
    drawn.forEach((c) => { nextInv[c.id] = (nextInv[c.id] || 0) + 1; });
    updateSave({ ...save, gp: save.gp - pack.cost, inventory: nextInv });
    setPackResult(drawn);
    playSE(drawn.some((c) => c.rarity === 'LR' || c.rarity === 'SR') ? 'rare' : 'click');
  };

  // --- 自作デッキ保存 ---
  const totalEditCount = Object.values(editCards).reduce((a, b) => a + b, 0);
  const saveCustomDeck = () => {
    if (totalEditCount !== 50) return showToast(`現在 ${totalEditCount} 枚です。ちょうど50枚にしてください`);
    const flat = [];
    Object.entries(editCards).forEach(([id, n]) => { for (let i = 0; i < n; i++) flat.push(id); });
    const newDeck = { id: `custom_${Date.now()}`, name: editName || 'オリジナルデッキ', cards: flat };
    updateSave({ ...save, customDecks: [...save.customDecks, newDeck] });
    setMyDeckId(newDeck.id);
    showToast('オリジナルデッキを保存しました！');
    setScreen('HOME');
  };

  // ================= 画面レンダリング =================
  if (screen === 'OP') {
    return (
      <div onClick={() => { playSE('rare'); setScreen('HOME'); }} className="h-full flex flex-col items-center justify-center bg-gradient-to-b from-slate-950 via-blue-950 to-slate-950 p-6 text-center cursor-pointer">
        <svg viewBox="0 0 200 120" className="w-56 mb-4 drop-shadow-[0_0_20px_rgba(56,189,248,0.6)]">
          <path d="M100 72 L20 20 L50 62 L100 92 L150 62 L180 20 Z" fill="#f59e0b" />
          <polygon points="100,40 114,68 100,96 86,68" fill="#ef4444" />
        </svg>
        <h1 className="text-3xl font-black tracking-widest text-transparent bg-clip-text bg-gradient-to-r from-sky-400 via-white to-amber-400">GCG SIMULATOR</h1>
        <p className="text-xs text-sky-300 mt-2 tracking-widest">ONLINE BATTLE &amp; DECK BUILDER</p>
        <div className="mt-10 px-6 py-3 rounded-full bg-sky-500/20 border border-sky-400 text-sky-200 font-bold animate-pulse">▶ TAP TO LAUNCH</div>
      </div>
    );
  }

  return (
    <div className="min-h-full bg-slate-950 text-white pb-10">
      {toast && <div className="fixed top-3 left-1/2 -translate-x-1/2 z-50 bg-amber-500 text-slate-950 font-bold px-4 py-2 rounded-full shadow-lg text-sm">{toast}</div>}

      {/* ヘッダー */}
      {screen !== 'BATTLE' && (
        <div className="flex items-center justify-between px-4 py-3 bg-slate-900 border-b border-slate-800 sticky top-0 z-30">
          <button onClick={() => setScreen('HOME')} className="font-black text-sky-400 tracking-wider">GCG SIM</button>
          <div className="flex items-center gap-2">
            <span className="bg-amber-500/20 border border-amber-400/50 text-amber-300 px-3 py-1 rounded-full text-xs font-bold">💰 {save.gp} GP</span>
            <button onClick={() => updateSave({ ...save, gp: save.gp + 300 })} className="text-[10px] bg-slate-800 px-2 py-1 rounded text-slate-300">+300</button>
          </div>
        </div>
      )}

      {/* ホーム画面 */}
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
          <button onClick={() => { ensureFirebase(); setScreen('LOBBY'); }} className="w-full py-3.5 rounded-xl bg-gradient-to-r from-emerald-600 to-teal-600 font-bold">🌐 オンライン対戦 (6桁コード)</button>

          <div className="grid grid-cols-2 gap-3">
            <button onClick={() => { setPackResult(null); setScreen('PACK'); }} className="py-4 rounded-xl bg-gradient-to-br from-amber-500 to-orange-600 font-bold text-slate-950 shadow">🎁 パック開封</button>
            <button onClick={() => setScreen('DECK')} className="py-4 rounded-xl bg-gradient-to-br from-indigo-600 to-purple-600 font-bold shadow">🃏 デッキ構築</button>
          </div>
        </div>
      )}

      {/* パック開封画面 */}
      {screen === 'PACK' && (
        <div className="p-4 max-w-md mx-auto space-y-4">
          <h2 className="font-black text-lg">🎁 仮想ブースターパック</h2>
          <div className="space-y-3">
            {PACKS.map((p) => (
              <div key={p.id} className={`p-4 rounded-xl bg-gradient-to-r ${p.color} flex items-center justify-between shadow-lg`}>
                <div>
                  <div className="font-black text-sm">{p.name}</div>
                  <div className="text-[11px] opacity-90">{p.desc}</div>
                </div>
                <button onClick={() => openPack(p)} className="bg-slate-950/80 text-amber-300 px-4 py-2 rounded-lg font-bold text-xs">{p.cost} GP</button>
              </div>
            ))}
          </div>
          {packResult && (
            <div className="bg-slate-900 p-4 rounded-xl border border-amber-400/50 space-y-2">
              <div className="text-xs font-bold text-amber-300">✨ 開封結果 (5枚獲得！)</div>
              <div className="grid grid-cols-1 gap-2">
                {packResult.map((c, i) => (
                  <div key={i} className="flex items-center justify-between bg-slate-800 p-2 rounded-lg border border-slate-700">
                    <span className={`text-[10px] font-black px-2 py-0.5 rounded ${c.rarity === 'LR' ? 'bg-amber-400 text-slate-950' : c.rarity === 'SR' ? 'bg-purple-500' : 'bg-slate-600'}`}>{c.rarity}</span>
                    <span className="font-bold text-sm flex-1 ml-2">{c.name}</span>
                    <span className="text-xs text-slate-400">所持: {save.inventory[c.id] || 0}</span>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      )}

      {/* デッキ構築画面 */}
      {screen === 'DECK' && (
        <div className="p-4 max-w-md mx-auto space-y-3">
          <div className="flex items-center justify-between">
            <h2 className="font-black">🃏 デッキ構築 ({totalEditCount}/50)</h2>
            <button onClick={saveCustomDeck} className="bg-emerald-500 text-slate-950 font-bold px-3 py-1.5 rounded-lg text-xs">保存する</button>
          </div>
          <input value={editName} onChange={(e) => setEditName(e.target.value)} className="w-full bg-slate-900 border border-slate-700 p-2 rounded-lg text-sm" placeholder="デッキ名" />
          <div className="space-y-2 max-h-[65vh] overflow-y-auto">
            {Object.values(CARDS).map((c) => {
              const owned = save.inventory[c.id] || 0;
              const inDeck = editCards[c.id] || 0;
              return (
                <div key={c.id} className="flex items-center justify-between bg-slate-900 p-2.5 rounded-lg border border-slate-800">
                  <div className="flex-1">
                    <div className="font-bold text-xs">{c.name} <span className="text-amber-400">[{c.rarity}]</span></div>
                    <div className="text-[10px] text-slate-400">Lv.{c.lv} / Cost.{c.cost} / 所持:{owned}</div>
                  </div>
                  <div className="flex items-center gap-2">
                    <button onClick={() => setEditCards({ ...editCards, [c.id]: Math.max(0, inDeck - 1) })} className="w-7 h-7 bg-slate-800 rounded font-bold">-</button>
                    <span className="w-5 text-center font-bold text-sm">{inDeck}</span>
                    <button onClick={() => setEditCards({ ...editCards, [c.id]: Math.min(4, owned, inDeck + 1) })} className="w-7 h-7 bg-sky-600 rounded font-bold">+</button>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* オンラインロビー */}
      {screen === 'LOBBY' && (
        <div className="p-4 max-w-md mx-auto space-y-4">
          <div className="text-xs bg-slate-900 p-3 rounded-lg border border-slate-800">通信状態: <span className="text-emerald-400 font-bold">{fb.status}</span></div>
          <button onClick={createRoom} className="w-full py-3.5 rounded-xl bg-sky-600 font-bold">ルームを作成する</button>
          {roomCode && (
            <div className="bg-slate-900 p-4 rounded-xl border border-sky-500 text-center space-y-2">
              <div className="text-xs text-slate-400">ルームコード</div>
              <div className="text-3xl font-black tracking-widest text-amber-400 select-all">{roomCode}</div>
              <button onClick={() => { navigator.clipboard?.writeText(roomCode); showToast('コピーしました！'); }} className="bg-slate-800 px-4 py-1.5 rounded-lg text-xs">📋 コピー</button>
            </div>
          )}
          <div className="flex gap-2">
            <input value={joinInput} onChange={(e) => setJoinInput(e.target.value)} maxLength={6} placeholder="6桁コード入力" className="flex-1 bg-slate-900 border border-slate-700 p-3 rounded-xl uppercase font-bold tracking-widest" />
            <button onClick={joinRoom} className="bg-emerald-600 px-5 rounded-xl font-bold">参加</button>
          </div>
          {lobbyMsg && <div className="text-xs text-amber-300 bg-slate-900 p-3 rounded-lg">{lobbyMsg}</div>}
        </div>
      )}

      {/* バトル画面 */}
      {screen === 'BATTLE' && game && (
        <div className="p-2 max-w-md mx-auto flex flex-col gap-2">
          {/* 相手ステータス */}
          <div className="flex items-center justify-between bg-slate-900 px-3 py-2 rounded-xl border border-rose-500/40">
            <span className="text-xs font-bold text-rose-400">ENEMY</span>
            <div className="flex gap-3 text-xs font-black">
              <span>🛡️ {game[oppKey].shields}</span>
              <span>Lv.{game[oppKey].lv}</span>
              <span>⚡ {game[oppKey].res}/{game[oppKey].maxRes}</span>
            </div>
            <button onClick={() => setScreen('HOME')} className="text-[10px] bg-slate-800 px-2 py-1 rounded">撤退</button>
          </div>

          {/* 相手シールド攻撃ターゲット */}
          {selectedAttacker !== null && (
            <button onClick={() => attackTarget('SHIELD')} className="w-full py-2 bg-rose-600 rounded-lg font-black text-xs animate-pulse">🎯 相手シールドへダイレクトアタック！</button>
          )}

          {/* 相手フィールド */}
          <div className="grid grid-cols-3 gap-1.5 min-h-[96px] bg-slate-900/50 p-1.5 rounded-xl border border-slate-800">
            {game[oppKey].field.map((u, idx) => (
              <div key={u.uid} onClick={() => selectedAttacker !== null ? attackTarget(idx) : setInspectCard(u)} className={`p-1.5 rounded-lg border ${selectedAttacker !== null ? 'border-rose-400 animate-pulse' : 'border-slate-700'} bg-slate-900`}>
                <div className="h-10"><CardArt art={u.art} color={u.color} /></div>
                <div className="text-[10px] font-bold truncate mt-1">{u.name}</div>
                <div className="text-[11px] font-black text-rose-400">AP {u.curAp} / HP {u.curHp}</div>
              </div>
            ))}
          </div>

          {/* バトルログ */}
          <div className="text-center text-[11px] bg-slate-900 py-1.5 px-2 rounded-lg text-sky-300 border border-slate-800">{game.log}</div>

          {/* 自分フィールド */}
          <div className="grid grid-cols-3 gap-1.5 min-h-[96px] bg-slate-900/50 p-1.5 rounded-xl border border-slate-800">
            {game[myKey].field.map((u, idx) => (
              <div key={u.uid} onClick={() => isMyTurn && !u.rested ? setSelectedAttacker(selectedAttacker === idx ? null : idx) : setInspectCard(u)} className={`p-1.5 rounded-lg border ${selectedAttacker === idx ? 'border-amber-400 ring-2 ring-amber-400' : 'border-sky-500/40'} ${u.rested ? 'opacity-50' : ''} bg-slate-900`}>
                <div className="h-10"><CardArt art={u.art} color={u.color} /></div>
                <div className="text-[10px] font-bold truncate mt-1">{u.name}</div>
                <div className="text-[11px] font-black text-sky-400">AP {u.curAp} / HP {u.curHp}</div>
              </div>
            ))}
          </div>

          {/* 自分大型HUD */}
          <div className="grid grid-cols-3 gap-2 bg-slate-900 p-2.5 rounded-xl border border-sky-500/50 text-center">
            <div>
              <div className="text-[10px] text-slate-400">SHIELD</div>
              <div className="text-xl font-black text-sky-400">{game[myKey].shields}</div>
            </div>
            <div>
              <div className="text-[10px] text-slate-400">LEVEL</div>
              <div className="text-xl font-black text-amber-400">Lv.{game[myKey].lv}</div>
            </div>
            <div>
              <div className="text-[10px] text-slate-400">RESOURCE</div>
              <div className="text-xl font-black text-emerald-400">{game[myKey].res}/{game[myKey].maxRes}</div>
            </div>
          </div>

          {/* ターン終了ボタン */}
          <button disabled={!isMyTurn} onClick={endTurn} className={`w-full py-3 rounded-xl font-black ${isMyTurn ? 'bg-amber-500 text-slate-950' : 'bg-slate-800 text-slate-500'}`}>
            {game.winner ? (game.winner === myKey ? '🏆 VICTORY!' : '💀 DEFEAT...') : isMyTurn ? 'ターン終了 ▶' : '相手のターン中...'}
          </button>

          {/* 手札 */}
          <div className="flex gap-2 overflow-x-auto pb-2">
            {game[myKey].hand.map((c, idx) => {
              const canPlay = isMyTurn && c.lv <= game[myKey].lv && c.cost <= game[myKey].res;
              return (
                <div key={c.uid} onClick={() => playCard(idx)} className={`min-w-[104px] p-2 rounded-xl border ${canPlay ? 'border-emerald-400 bg-slate-900' : 'border-slate-800 bg-slate-950 opacity-60'}`}>
                  <div className="flex justify-between text-[10px] font-black mb-1">
                    <span className="text-amber-400">Lv.{c.lv}</span>
                    <span className="text-emerald-400">C.{c.cost}</span>
                  </div>
                  <div className="h-10"><CardArt art={c.art} color={c.color} /></div>
                  <div className="text-[10px] font-bold truncate mt-1">{c.name}</div>
                  <div className="text-[9px] text-slate-400 line-clamp-2 mt-0.5">{c.text}</div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* カード詳細モーダル */}
      {inspectCard && (
        <div onClick={() => setInspectCard(null)} className="fixed inset-0 bg-black/80 z-50 flex items-center justify-center p-6">
          <div className="bg-slate-900 border border-sky-500 p-5 rounded-2xl max-w-xs w-full space-y-2">
            <div className="text-lg font-black">{inspectCard.name}</div>
            <div className="text-xs text-amber-400">Lv.{inspectCard.lv} / Cost.{inspectCard.cost} / {inspectCard.rarity}</div>
            <p className="text-sm text-slate-200">{inspectCard.text}</p>
          </div>
        </div>
      )}
    </div>
  );
}

createRoot(document.getElementById('root')).render(<App />);
