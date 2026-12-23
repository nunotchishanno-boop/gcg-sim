import { initializeApp } from 'firebase/app';
import { getAuth, signInAnonymously } from 'firebase/auth';
import { getFirestore } from 'firebase/firestore';

// --- Firebase 初期化 (Vercelの環境変数から自動読み込み) ---
const firebaseConfig = {
  apiKey: import.meta.env.VITE_FIREBASE_API_KEY || '',
  authDomain: import.meta.env.VITE_FIREBASE_AUTH_DOMAIN || '',
  projectId: import.meta.env.VITE_FIREBASE_PROJECT_ID || '',
  storageBucket: import.meta.env.VITE_FIREBASE_STORAGE_BUCKET || '',
  messagingSenderId: import.meta.env.VITE_FIREBASE_MESSAGING_SENDER_ID || '',
  appId: import.meta.env.VITE_FIREBASE_APP_ID || '',
};

export const APP_ID = import.meta.env.VITE_APP_ID || 'gcg-pwa-v1';
let db = null;
let auth = null;

export const initFirebase = async () => {
  if (!firebaseConfig.apiKey) return { db: null, uid: null, error: 'Firebase環境変数が未設定です' };
  try {
    if (!db) {
      const app = initializeApp(firebaseConfig);
      auth = getAuth(app);
      db = getFirestore(app);
    }
    const cred = auth.currentUser ? { user: auth.currentUser } : await signInAnonymously(auth);
    return { db, uid: cred.user.uid, error: null };
  } catch (e) {
    return { db: null, uid: null, error: e.message };
  }
};

// --- 全カードデータベース (レアリティ・パック収録情報付き) ---
export const CARDS = {
  // 連邦 (青)
  rx78: { id: 'rx78', name: 'RX-78-2 ガンダム', type: 'UNIT', color: 'BLUE', lv: 4, cost: 3, ap: 4, hp: 5, rarity: 'LR', pack: 'P1', link: 'アムロ', kw: ['先制'], text: '【先制】リンク時AP+1/HP+1。敵ユニットを撃破した時、反撃を受けない。', art: 'gundam' },
  guncannon: { id: 'guncannon', name: 'ガンキャノン', type: 'UNIT', color: 'BLUE', lv: 3, cost: 2, ap: 3, hp: 4, rarity: 'R', pack: 'P1', kw: ['配備時'], effect: 'ping1', text: '【配備時】相手のユニット1体に1ダメージ。', art: 'cannon' },
  gm: { id: 'gm', name: 'ジム', type: 'UNIT', color: 'BLUE', lv: 2, cost: 1, ap: 2, hp: 2, rarity: 'C', pack: 'P1', kw: ['ブロッカー'], text: '【ブロッカー】相手の攻撃を肩代わりできる。', art: 'gm' },
  amuro: { id: 'amuro', name: 'アムロ・レイ', type: 'PILOT', color: 'BLUE', lv: 3, cost: 1, ap: 2, hp: 1, rarity: 'SR', pack: 'P1', text: 'リンク対象：ガンダム系。セット時AP+2/HP+1。', art: 'pilot' },
  whitebase: { id: 'whitebase', name: 'ホワイトベース', type: 'BASE', color: 'BLUE', lv: 3, cost: 2, ap: 0, hp: 5, rarity: 'R', pack: 'P1', kw: ['配備時'], effect: 'draw1', text: '【配備時】カードを1枚引く。', art: 'base' },

  // ガンダムW (緑)
  wing: { id: 'wing', name: 'ウイングガンダムゼロ', type: 'UNIT', color: 'GREEN', lv: 5, cost: 4, ap: 6, hp: 5, rarity: 'LR', pack: 'P1', link: 'ヒイロ', kw: ['配備時'], effect: 'aoe2', text: '【配備時】相手の全ユニットに2ダメージ。', art: 'wing' },
  deathscythe: { id: 'deathscythe', name: 'ガンダムデスサイズ', type: 'UNIT', color: 'GREEN', lv: 3, cost: 2, ap: 4, hp: 3, rarity: 'SR', pack: 'P1', kw: ['先制'], text: '【先制】高火力のアタッカー。', art: 'wing' },
  leo: { id: 'leo', name: 'リーオー', type: 'UNIT', color: 'GREEN', lv: 1, cost: 1, ap: 2, hp: 2, rarity: 'C', pack: 'P1', kw: [], text: '序盤を支える量産機。', art: 'monoeye' },
  heero: { id: 'heero', name: 'ヒイロ・ユイ', type: 'PILOT', color: 'GREEN', lv: 3, cost: 1, ap: 2, hp: 2, rarity: 'SR', pack: 'P1', text: 'リンク対象：ウイング系。セット時AP+2/HP+2。', art: 'pilot' },

  // SEED & フリーダム (白)
  freedom: { id: 'freedom', name: 'フリーダムガンダム', type: 'UNIT', color: 'WHITE', lv: 5, cost: 4, ap: 5, hp: 6, rarity: 'LR', pack: 'P2', link: 'キラ', kw: ['配備時', 'ブロッカー'], effect: 'aoe1', text: '【配備時】敵全体に1ダメージ。【ブロッカー】', art: 'seed' },
  strike: { id: 'strike', name: 'エールストライク', type: 'UNIT', color: 'WHITE', lv: 3, cost: 2, ap: 3, hp: 4, rarity: 'R', pack: 'P2', link: 'キラ', kw: ['ブロッカー'], text: '【ブロッカー】攻守のバランスに優れる。', art: 'seed' },
  dagger: { id: 'dagger', name: 'ストライクダガー', type: 'UNIT', color: 'WHITE', lv: 2, cost: 1, ap: 2, hp: 3, rarity: 'C', pack: 'P2', kw: ['ブロッカー'], text: '【ブロッカー】堅実な防御役。', art: 'gm' },
  kira: { id: 'kira', name: 'キラ・ヤマト', type: 'PILOT', color: 'WHITE', lv: 3, cost: 1, ap: 2, hp: 2, rarity: 'SR', pack: 'P2', text: 'リンク対象：ストライク/フリーダム。', art: 'pilot' },

  // ダブルオー (青)
  oo: { id: 'oo', name: 'ダブルオーライザー', type: 'UNIT', color: 'BLUE', lv: 5, cost: 4, ap: 5, hp: 5, rarity: 'LR', pack: 'P2', link: '刹那', kw: ['先制', 'アタック時'], effect: 'atkBuff2', text: '【先制】【アタック時】このターンAP+2。', art: 'oo' },
  exia: { id: 'exia', name: 'ガンダムエクシア', type: 'UNIT', color: 'BLUE', lv: 3, cost: 2, ap: 4, hp: 3, rarity: 'SR', pack: 'P2', link: '刹那', kw: ['先制'], text: '【先制】近接特化の速攻機。', art: 'oo' },
  setsuna: { id: 'setsuna', name: '刹那・F・セイエイ', type: 'PILOT', color: 'BLUE', lv: 3, cost: 1, ap: 3, hp: 1, rarity: 'SR', pack: 'P2', text: 'リンク対象：エクシア/ダブルオー。', art: 'pilot' },

  // オルフェンズ (赤)
  barbatos: { id: 'barbatos', name: 'バルバトスルプスレクス', type: 'UNIT', color: 'RED', lv: 5, cost: 4, ap: 7, hp: 4, rarity: 'LR', pack: 'P2', link: '三日月', kw: ['先制'], text: '【先制】圧倒的なAP7の超火力。', art: 'ibo' },
  gusion: { id: 'gusion', name: 'グシオンリベイク', type: 'UNIT', color: 'RED', lv: 3, cost: 2, ap: 3, hp: 5, rarity: 'R', pack: 'P2', kw: ['ブロッカー'], text: '【ブロッカー】高HPで盤面を守る。', art: 'ibo' },
  mikazuki: { id: 'mikazuki', name: '三日月・オーガス', type: 'PILOT', color: 'RED', lv: 3, cost: 1, ap: 3, hp: 1, rarity: 'SR', pack: 'P2', text: 'リンク対象：バルバトス。', art: 'pilot' },

  // ユニコーン & ∀・ターンX (白/緑)
  unicorn: { id: 'unicorn', name: 'ユニコーンガンダム(NT-D)', type: 'UNIT', color: 'WHITE', lv: 5, cost: 4, ap: 6, hp: 6, rarity: 'LR', pack: 'P3', link: 'バナージ', kw: ['配備時'], effect: 'heal1', text: '【配備時】自分のシールドを1枚回復。', art: 'uc' },
  banagher: { id: 'banagher', name: 'バナージ・リンクス', type: 'PILOT', color: 'WHITE', lv: 3, cost: 1, ap: 2, hp: 2, rarity: 'SR', pack: 'P3', text: 'リンク対象：ユニコーン。', art: 'pilot' },
  turnx: { id: 'turnx', name: 'ターンX', type: 'UNIT', color: 'GREEN', lv: 6, cost: 5, ap: 7, hp: 6, rarity: 'LR', pack: 'P3', kw: ['配備時'], effect: 'aoe2', text: '【配備時】月光蝶：敵全体に2ダメージ。', art: 'turn' },
  turna: { id: 'turna', name: '∀ガンダム', type: 'UNIT', color: 'WHITE', lv: 5, cost: 4, ap: 5, hp: 7, rarity: 'LR', pack: 'P3', kw: ['配備時', 'ブロッカー'], effect: 'heal1', text: '【配備時】シールド+1。【ブロッカー】', art: 'turn' },

  // 汎用コマンド
  cmd_beam: { id: 'cmd_beam', name: 'ハイパー・バズーカ', type: 'CMD', color: 'BLUE', lv: 2, cost: 2, ap: 0, hp: 0, rarity: 'C', pack: 'P1', effect: 'dmg3', text: '相手ユニット1体に3ダメージ。', art: 'cmd' },
  cmd_draw: { id: 'cmd_draw', name: '溢れる慈愛', type: 'CMD', color: 'WHITE', lv: 2, cost: 1, ap: 0, hp: 0, rarity: 'R', pack: 'P2', effect: 'draw2', text: 'カードを2枚引く。', art: 'cmd' },
  cmd_buff: { id: 'cmd_buff', name: 'トランザム発動', type: 'CMD', color: 'RED', lv: 3, cost: 2, ap: 0, hp: 0, rarity: 'SR', pack: 'P3', effect: 'buffAll2', text: '味方全ユニットのAP+2。', art: 'cmd' },
};

export const PACKS = [
  { id: 'P1', name: '第1弾：宇宙世紀＆W', desc: 'RX-78-2 / ウイングゼロ収録', cost: 150, color: 'from-blue-600 to-emerald-600' },
  { id: 'P2', name: '第2弾：00＆SEED＆鉄血', desc: 'ダブルオー / フリーダム / バルバトス収録', cost: 150, color: 'from-cyan-600 to-rose-600' },
  { id: 'P3', name: '第3弾：UC＆月光蝶', desc: 'ユニコーン / ターンX / ∀ガンダム収録', cost: 150, color: 'from-indigo-600 to-amber-500' },
];

const build50 = (recipe) => {
  const list = [];
  Object.entries(recipe).forEach(([id, count]) => {
    for (let i = 0; i < count; i++) list.push(id);
  });
  while (list.length < 50) list.push('gm');
  return list.slice(0, 50);
};

export const STARTER_DECKS = [
  { id: 'd_uc', name: '連邦の白い悪魔', cards: build50({ rx78: 4, guncannon: 8, gm: 14, amuro: 6, whitebase: 6, cmd_beam: 12 }) },
  { id: 'd_w', name: '緑白ウイング', cards: build50({ wing: 4, deathscythe: 8, leo: 14, heero: 6, cmd_draw: 10, cmd_beam: 8 }) },
  { id: 'd_seed', name: 'SEEDフリーダム', cards: build50({ freedom: 4, strike: 10, dagger: 14, kira: 6, cmd_draw: 10, cmd_beam: 6 }) },
  { id: 'd_00', name: 'ガンダム00 速攻', cards: build50({ oo: 4, exia: 10, gm: 12, setsuna: 6, cmd_buff: 8, cmd_beam: 10 }) },
  { id: 'd_ibo', name: '鉄血のオルフェンズ', cards: build50({ barbatos: 4, gusion: 12, leo: 12, mikazuki: 6, cmd_buff: 10, cmd_beam: 6 }) },
  { id: 'd_unicorn', name: 'ガンダムUC 覚醒', cards: build50({ unicorn: 4, strike: 10, dagger: 14, banagher: 6, cmd_draw: 10, whitebase: 6 }) },
  { id: 'd_turn', name: 'ターンX＆∀ 月光蝶', cards: build50({ turnx: 4, turna: 4, leo: 14, dagger: 10, cmd_draw: 10, cmd_buff: 8 }) },
];

// --- ローカルセーブ管理 (所持カード・GP・自作デッキ) ---
const SAVE_KEY = 'gcg_pwa_save_v1';

export const loadSaveData = () => {
  try {
    const raw = localStorage.getItem(SAVE_KEY);
    if (raw) return JSON.parse(raw);
  } catch {}
  // 初期状態：基本カードを4枚ずつ所持＋600GPプレゼント
  const initialInv = {};
  Object.keys(CARDS).forEach((id) => {
    initialInv[id] = CARDS[id].rarity === 'LR' ? 1 : 4;
  });
  return { gp: 600, inventory: initialInv, customDecks: [] };
};

export const persistSaveData = (data) => {
  try {
    localStorage.setItem(SAVE_KEY, JSON.stringify(data));
  } catch {}
};

// パック1回開封 (5枚抽選)
export const rollPack = (packId) => {
  const pool = Object.values(CARDS).filter((c) => c.pack === packId);
  const byRarity = (r) => pool.filter((c) => c.rarity === r);
  const pick = (arr) => arr[Math.floor(Math.random() * arr.length)] || pool[0];
  const results = [];
  for (let i = 0; i < 5; i++) {
    const roll = Math.random();
    let card;
    if (i === 4 && roll < 0.25 && byRarity('LR').length) card = pick(byRarity('LR'));
    else if (i === 4 && byRarity('SR').length) card = pick(byRarity('SR'));
    else if (roll < 0.08 && byRarity('LR').length) card = pick(byRarity('LR'));
    else if (roll < 0.30 && byRarity('SR').length) card = pick(byRarity('SR'));
    else if (roll < 0.65 && byRarity('R').length) card = pick(byRarity('R'));
    else card = pick(byRarity('C').length ? byRarity('C') : pool);
    results.push(card);
  }
  return results;
};
