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

// --- 全カードデータベース (計43種・4パック収録) ---
export const CARDS = {
  // === 第1弾：宇宙世紀＆W (P1) ===
  rx78: { id: 'rx78', name: 'RX-78-2 ガンダム', type: 'UNIT', color: 'BLUE', lv: 4, cost: 3, ap: 4, hp: 5, rarity: 'LR', pack: 'P1', link: 'アムロ', kw: ['先制'], text: '【先制】リンク時AP+1/HP+1。敵を撃破すると反撃を受けない。', art: 'gundam' },
  nu: { id: 'nu', name: 'νガンダム', type: 'UNIT', color: 'BLUE', lv: 6, cost: 5, ap: 6, hp: 6, rarity: 'LR', pack: 'P1', link: 'アムロ', kw: ['先制', '配備時'], effect: 'aoe1', text: '【先制】【配備時】フィン・ファンネル：敵全体に1ダメージ。', art: 'gundam' },
  guncannon: { id: 'guncannon', name: 'ガンキャノン', type: 'UNIT', color: 'BLUE', lv: 3, cost: 2, ap: 3, hp: 4, rarity: 'R', pack: 'P1', kw: ['配備時'], effect: 'ping1', text: '【配備時】相手のユニット1体に1ダメージ。', art: 'cannon' },
  gm: { id: 'gm', name: 'ジム', type: 'UNIT', color: 'BLUE', lv: 2, cost: 1, ap: 2, hp: 2, rarity: 'C', pack: 'P1', kw: ['ブロッカー'], text: '【ブロッカー】相手の攻撃を肩代わりできる。', art: 'gm' },
  amuro: { id: 'amuro', name: 'アムロ・レイ', type: 'PILOT', color: 'BLUE', lv: 3, cost: 1, ap: 2, hp: 1, rarity: 'SR', pack: 'P1', text: 'リンク対象：ガンダム/νガンダム。AP+2/HP+1。', art: 'pilot' },
  whitebase: { id: 'whitebase', name: 'ホワイトベース', type: 'BASE', color: 'BLUE', lv: 3, cost: 2, ap: 0, hp: 5, rarity: 'R', pack: 'P1', kw: ['配備時'], effect: 'draw1', text: '【配備時】カードを1枚引く。', art: 'base' },

  wing: { id: 'wing', name: 'ウイングゼロカスタム', type: 'UNIT', color: 'GREEN', lv: 5, cost: 4, ap: 6, hp: 5, rarity: 'LR', pack: 'P1', link: 'ヒイロ', kw: ['配備時'], effect: 'aoe2', text: '【配備時】ツインバスターライフル：敵全体に2ダメージ。', art: 'wing' },
  deathscythe: { id: 'deathscythe', name: 'ガンダムデスサイズ', type: 'UNIT', color: 'GREEN', lv: 3, cost: 2, ap: 4, hp: 3, rarity: 'SR', pack: 'P1', kw: ['先制'], text: '【先制】高火力の隠密アタッカー。', art: 'wing' },
  heavyarms: { id: 'heavyarms', name: 'ガンダムヘビーアームズ', type: 'UNIT', color: 'GREEN', lv: 4, cost: 3, ap: 4, hp: 4, rarity: 'R', pack: 'P1', kw: ['配備時'], effect: 'aoe1', text: '【配備時】全弾発射：敵全体に1ダメージ。', art: 'cannon' },
  leo: { id: 'leo', name: 'リーオー', type: 'UNIT', color: 'GREEN', lv: 1, cost: 1, ap: 2, hp: 2, rarity: 'C', pack: 'P1', kw: [], text: '序盤を支える量産機。', art: 'monoeye' },
  heero: { id: 'heero', name: 'ヒイロ・ユイ', type: 'PILOT', color: 'GREEN', lv: 3, cost: 1, ap: 2, hp: 2, rarity: 'SR', pack: 'P1', text: 'リンク対象：ウイング系。AP+2/HP+2。', art: 'pilot' },

  // === 第2弾：00＆SEED＆鉄血 (P2) ===
  sfreedom: { id: 'sfreedom', name: 'ストライクフリーダム', type: 'UNIT', color: 'WHITE', lv: 6, cost: 5, ap: 6, hp: 6, rarity: 'LR', pack: 'P2', link: 'キラ', kw: ['先制', '配備時'], effect: 'aoe2', text: '【先制】【配備時】ドラグーン一斉射撃：敵全体に2ダメージ。', art: 'seed' },
  freedom: { id: 'freedom', name: 'フリーダムガンダム', type: 'UNIT', color: 'WHITE', lv: 5, cost: 4, ap: 5, hp: 6, rarity: 'LR', pack: 'P2', link: 'キラ', kw: ['配備時', 'ブロッカー'], effect: 'aoe1', text: '【配備時】敵全体に1ダメージ。【ブロッカー】', art: 'seed' },
  strike: { id: 'strike', name: 'エールストライク', type: 'UNIT', color: 'WHITE', lv: 3, cost: 2, ap: 3, hp: 4, rarity: 'R', pack: 'P2', link: 'キラ', kw: ['ブロッカー'], text: '【ブロッカー】攻守のバランスに優れる。', art: 'seed' },
  dagger: { id: 'dagger', name: 'ストライクダガー', type: 'UNIT', color: 'WHITE', lv: 2, cost: 1, ap: 2, hp: 3, rarity: 'C', pack: 'P2', kw: ['ブロッカー'], text: '【ブロッカー】堅実な防御役。', art: 'gm' },
  kira: { id: 'kira', name: 'キラ・ヤマト', type: 'PILOT', color: 'WHITE', lv: 3, cost: 1, ap: 2, hp: 2, rarity: 'SR', pack: 'P2', text: 'リンク対象：ストライク/フリーダム系。', art: 'pilot' },

  oo: { id: 'oo', name: 'ダブルオーライザー', type: 'UNIT', color: 'BLUE', lv: 5, cost: 4, ap: 5, hp: 5, rarity: 'LR', pack: 'P2', link: '刹那', kw: ['先制', 'アタック時'], effect: 'atkBuff2', text: '【先制】【アタック時】トランザム：このターンAP+2。', art: 'oo' },
  exia: { id: 'exia', name: 'ガンダムエクシア', type: 'UNIT', color: 'BLUE', lv: 3, cost: 2, ap: 4, hp: 3, rarity: 'SR', pack: 'P2', link: '刹那', kw: ['先制'], text: '【先制】近接特化の速攻機。', art: 'oo' },
  dynames: { id: 'dynames', name: 'ガンダムデュナメス', type: 'UNIT', color: 'GREEN', lv: 3, cost: 2, ap: 3, hp: 3, rarity: 'R', pack: 'P2', kw: ['配備時'], effect: 'ping1', text: '【配備時】狙い撃つ：敵1体に1ダメージ。', art: 'oo' },
  setsuna: { id: 'setsuna', name: '刹那・F・セイエイ', type: 'PILOT', color: 'BLUE', lv: 3, cost: 1, ap: 3, hp: 1, rarity: 'SR', pack: 'P2', text: 'リンク対象：エクシア/ダブルオー。', art: 'pilot' },

  barbatos: { id: 'barbatos', name: 'バルバトスルプスレクス', type: 'UNIT', color: 'RED', lv: 5, cost: 4, ap: 7, hp: 4, rarity: 'LR', pack: 'P2', link: '三日月', kw: ['先制'], text: '【先制】圧倒的なAP7の超火力。', art: 'ibo' },
  gusion: { id: 'gusion', name: 'グシオンリベイク', type: 'UNIT', color: 'RED', lv: 3, cost: 2, ap: 3, hp: 5, rarity: 'R', pack: 'P2', kw: ['ブロッカー'], text: '【ブロッカー】高HPで盤面を守る。', art: 'ibo' },
  mikazuki: { id: 'mikazuki', name: '三日月・オーガス', type: 'PILOT', color: 'RED', lv: 3, cost: 1, ap: 3, hp: 1, rarity: 'SR', pack: 'P2', text: 'リンク対象：バルバトス。', art: 'pilot' },

  // === 第3弾：UC＆月光蝶＆G (P3) ===
  unicorn: { id: 'unicorn', name: 'ユニコーンガンダム(NT-D)', type: 'UNIT', color: 'WHITE', lv: 5, cost: 4, ap: 6, hp: 6, rarity: 'LR', pack: 'P3', link: 'バナージ', kw: ['配備時'], effect: 'heal1', text: '【配備時】可能性の獣：自分のシールドを1枚回復。', art: 'uc' },
  banshee: { id: 'banshee', name: 'バンシィ・ノルン', type: 'UNIT', color: 'WHITE', lv: 5, cost: 4, ap: 6, hp: 5, rarity: 'SR', pack: 'P3', kw: ['先制'], text: '【先制】黒き獅子の猛攻。', art: 'uc' },
  banagher: { id: 'banagher', name: 'バナージ・リンクス', type: 'PILOT', color: 'WHITE', lv: 3, cost: 1, ap: 2, hp: 2, rarity: 'SR', pack: 'P3', text: 'リンク対象：ユニコーン。', art: 'pilot' },
  turnx: { id: 'turnx', name: 'ターンX', type: 'UNIT', color: 'GREEN', lv: 6, cost: 5, ap: 7, hp: 6, rarity: 'LR', pack: 'P3', kw: ['配備時'], effect: 'aoe2', text: '【配備時】月光蝶：敵全体に2ダメージ。', art: 'turn' },
  turna: { id: 'turna', name: '∀ガンダム', type: 'UNIT', color: 'WHITE', lv: 5, cost: 4, ap: 5, hp: 7, rarity: 'LR', pack: 'P3', kw: ['配備時', 'ブロッカー'], effect: 'heal1', text: '【配備時】シールド+1。【ブロッカー】', art: 'turn' },
  kowloon: { id: 'kowloon', name: 'クーロンガンダム', type: 'UNIT', color: 'RED', lv: 4, cost: 3, ap: 5, hp: 4, rarity: 'SR', pack: 'P3', kw: ['先制', 'アタック時'], effect: 'atkBuff2', text: '【先制】【アタック時】東方不敗流：AP+2。', art: 'ibo' },

  // === 第4弾：ライバル＆エース集結 (P4) ===
  sazabi: { id: 'sazabi', name: 'サザビー', type: 'UNIT', color: 'RED', lv: 6, cost: 5, ap: 7, hp: 6, rarity: 'LR', pack: 'P4', link: 'シャア', kw: ['先制', '配備時'], effect: 'aoe1', text: '【先制】【配備時】ファンネル展開：敵全体に1ダメージ。', art: 'monoeye' },
  char_zaku: { id: 'char_zaku', name: 'シャア専用ザクII', type: 'UNIT', color: 'RED', lv: 3, cost: 2, ap: 4, hp: 3, rarity: 'SR', pack: 'P4', link: 'シャア', kw: ['先制'], text: '【先制】通常の3倍のスピードで先手を取る。', art: 'monoeye' },
  zaku2: { id: 'zaku2', name: 'ザクII', type: 'UNIT', color: 'GREEN', lv: 1, cost: 1, ap: 2, hp: 2, rarity: 'C', pack: 'P4', kw: [], text: 'ジオン公国軍の主力MS。', art: 'monoeye' },
  bigzam: { id: 'bigzam', name: 'ビグ・ザム', type: 'UNIT', color: 'GREEN', lv: 6, cost: 5, ap: 6, hp: 8, rarity: 'LR', pack: 'P4', kw: ['配備時', 'ブロッカー'], effect: 'aoe2', text: '【配備時】全方位メガ粒子砲：敵全体に2ダメージ。【ブロッカー】', art: 'base' },
  char: { id: 'char', name: 'シャア・アズナブル', type: 'PILOT', color: 'RED', lv: 3, cost: 1, ap: 3, hp: 1, rarity: 'SR', pack: 'P4', text: 'リンク対象：サザビー/シャア専用ザクII。', art: 'pilot' },

  epyon: { id: 'epyon', name: 'ガンダムエピオン', type: 'UNIT', color: 'RED', lv: 5, cost: 4, ap: 7, hp: 4, rarity: 'LR', pack: 'P4', kw: ['先制', 'アタック時'], effect: 'atkBuff2', text: '【先制】【アタック時】ゼロシステム：このターンAP+2。', art: 'wing' },
  destiny: { id: 'destiny', name: 'デスティニーガンダム', type: 'UNIT', color: 'RED', lv: 5, cost: 4, ap: 6, hp: 5, rarity: 'LR', pack: 'P4', kw: ['先制', '配備時'], effect: 'ping1', text: '【先制】【配備時】パルマフィオキーナ：敵1体に1ダメージ。', art: 'seed' },
  sinanju: { id: 'sinanju', name: 'シナンジュ', type: 'UNIT', color: 'RED', lv: 5, cost: 4, ap: 6, hp: 5, rarity: 'SR', pack: 'P4', kw: ['先制'], text: '【先制】赤い彗星の再来。', art: 'monoeye' },
  kshatriya: { id: 'kshatriya', name: 'クシャトリヤ', type: 'UNIT', color: 'GREEN', lv: 4, cost: 3, ap: 4, hp: 6, rarity: 'SR', pack: 'P4', kw: ['配備時', 'ブロッカー'], effect: 'aoe1', text: '【配備時】敵全体に1ダメージ。【ブロッカー】', art: 'monoeye' },

  // === 汎用コマンド ===
  cmd_beam: { id: 'cmd_beam', name: 'ハイパー・バズーカ', type: 'CMD', color: 'BLUE', lv: 2, cost: 2, ap: 0, hp: 0, rarity: 'C', pack: 'P1', effect: 'dmg3', text: '相手ユニット1体に3ダメージ。', art: 'cmd' },
  cmd_draw: { id: 'cmd_draw', name: '溢れる慈愛', type: 'CMD', color: 'WHITE', lv: 2, cost: 1, ap: 0, hp: 0, rarity: 'R', pack: 'P2', effect: 'draw2', text: 'カードを2枚引く。', art: 'cmd' },
  cmd_buff: { id: 'cmd_buff', name: 'トランザム発動', type: 'CMD', color: 'RED', lv: 3, cost: 2, ap: 0, hp: 0, rarity: 'SR', pack: 'P3', effect: 'buffAll2', text: '味方全ユニットのAP+2。', art: 'cmd' },
  cmd_colony: { id: 'cmd_colony', name: 'アクシズ・ショック', type: 'CMD', color: 'BLUE', lv: 4, cost: 3, ap: 0, hp: 0, rarity: 'SR', pack: 'P4', effect: 'heal1', text: '自分のシールドを1枚回復する。', art: 'cmd' },
  cmd_funnel: { id: 'cmd_funnel', name: 'オールレンジ攻撃', type: 'CMD', color: 'RED', lv: 3, cost: 2, ap: 0, hp: 0, rarity: 'R', pack: 'P4', effect: 'aoe1', text: '相手の全ユニットに1ダメージ。', art: 'cmd' },
};

export const PACKS = [
  { id: 'P1', name: '第1弾：宇宙世紀＆W', desc: 'νガンダム / ウイングゼロカスタム収録', cost: 150, color: 'from-blue-600 to-emerald-600' },
  { id: 'P2', name: '第2弾：00＆SEED＆鉄血', desc: 'ストフリ / ダブルオー / バルバトス収録', cost: 150, color: 'from-cyan-600 to-rose-600' },
  { id: 'P3', name: '第3弾：UC＆月光蝶', desc: 'ユニコーン / ターンX / ∀ / クーロン収録', cost: 150, color: 'from-indigo-600 to-amber-500' },
  { id: 'P4', name: '第4弾：ライバル＆エース', desc: 'サザビー / エピオン / デスティニー / ビグ・ザム', cost: 150, color: 'from-rose-700 to-amber-600' },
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
  { id: 'd_uc', name: '連邦の白い悪魔', cards: build50({ rx78: 4, nu: 2, guncannon: 8, gm: 12, amuro: 6, whitebase: 6, cmd_beam: 12 }) },
  { id: 'd_w', name: '緑白ウイング', cards: build50({ wing: 4, deathscythe: 6, heavyarms: 6, leo: 10, zaku2: 4, heero: 6, cmd_draw: 8, cmd_beam: 6 }) },
  { id: 'd_seed', name: 'SEEDフリーダム', cards: build50({ sfreedom: 2, freedom: 4, strike: 10, dagger: 12, kira: 6, cmd_draw: 10, cmd_beam: 6 }) },
  { id: 'd_00', name: 'ガンダム00 速攻', cards: build50({ oo: 4, exia: 8, dynames: 6, gm: 10, setsuna: 6, cmd_buff: 8, cmd_beam: 8 }) },
  { id: 'd_ibo', name: '鉄血のオルフェンズ', cards: build50({ barbatos: 4, gusion: 10, kowloon: 4, leo: 10, mikazuki: 6, cmd_buff: 10, cmd_beam: 6 }) },
  { id: 'd_unicorn', name: 'ガンダムUC 覚醒', cards: build50({ unicorn: 4, banshee: 4, strike: 8, dagger: 12, banagher: 6, cmd_draw: 10, whitebase: 6 }) },
  { id: 'd_turn', name: 'ターンX＆∀ 月光蝶', cards: build50({ turnx: 4, turna: 4, leo: 14, dagger: 10, cmd_draw: 10, cmd_buff: 8 }) },
  { id: 'd_zeon', name: 'ジオン・赤い彗星', cards: build50({ sazabi: 4, char_zaku: 8, bigzam: 2, kshatriya: 6, zaku2: 12, char: 6, cmd_funnel: 6, cmd_buff: 6 }) },
  { id: 'd_rival', name: 'ライバル＆エース連合', cards: build50({ epyon: 4, destiny: 4, sinanju: 6, char_zaku: 6, zaku2: 12, char: 4, cmd_funnel: 8, cmd_buff: 6 }) },
];

// --- ローカルセーブ管理 (所持カード・GP・自作デッキ) ---
const SAVE_KEY = 'gcg_pwa_save_v1';

export const loadSaveData = () => {
  try {
    const raw = localStorage.getItem(SAVE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      return { gp: parsed.gp ?? 600, inventory: parsed.inventory || {}, customDecks: parsed.customDecks || [] };
    }
  } catch {}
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
    if (i === 4 && roll < 0.28 && byRarity('LR').length) card = pick(byRarity('LR'));
    else if (i === 4 && byRarity('SR').length) card = pick(byRarity('SR'));
    else if (roll < 0.08 && byRarity('LR').length) card = pick(byRarity('LR'));
    else if (roll < 0.30 && byRarity('SR').length) card = pick(byRarity('SR'));
    else if (roll < 0.65 && byRarity('R').length) card = pick(byRarity('R'));
    else card = pick(byRarity('C').length ? byRarity('C') : pool);
    results.push(card);
  }
  return results;
};
