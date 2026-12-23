import { initializeApp, getApps, getApp } from 'firebase/app';
import { getAuth, signInAnonymously } from 'firebase/auth';
import { getFirestore } from 'firebase/firestore';

export const APP_ID = 'gcg-sim';

const DEFAULT_FIREBASE_CONFIG = {
  apiKey: 'AIzaSyBS5fukv4ne1PxPBmVz77XjOX9llmQd4f0',
  authDomain: 'gcg-sim.firebaseapp.com',
  projectId: 'gcg-sim',
  storageBucket: 'gcg-sim.firebasestorage.app',
  messagingSenderId: '467718678632',
  appId: '1:467718678632:web:f2e6f3f201547cd56cf3dd',
};

const getFirebaseConfig = () => {
  const env = typeof import.meta !== 'undefined' && import.meta.env ? import.meta.env : {};
  const cfg = {
    apiKey: env.VITE_FIREBASE_API_KEY || DEFAULT_FIREBASE_CONFIG.apiKey,
    authDomain: env.VITE_FIREBASE_AUTH_DOMAIN || DEFAULT_FIREBASE_CONFIG.authDomain,
    projectId: env.VITE_FIREBASE_PROJECT_ID || DEFAULT_FIREBASE_CONFIG.projectId,
    storageBucket: env.VITE_FIREBASE_STORAGE_BUCKET || DEFAULT_FIREBASE_CONFIG.storageBucket,
    messagingSenderId: env.VITE_FIREBASE_MESSAGING_SENDER_ID || DEFAULT_FIREBASE_CONFIG.messagingSenderId,
    appId: env.VITE_FIREBASE_APP_ID || DEFAULT_FIREBASE_CONFIG.appId,
  };
  return cfg.apiKey ? cfg : null;
};

export const initFirebase = async () => {
  try {
    const cfg = getFirebaseConfig();
    if (!cfg) return { db: null, uid: null, error: 'Firebase設定が見つかりません' };
    const app = getApps().length ? getApp() : initializeApp(cfg);
    const auth = getAuth(app);
    const cred = auth.currentUser ? auth : await signInAnonymously(auth);
    const uid = cred?.user?.uid || auth.currentUser?.uid || null;
    const db = getFirestore(app);
    return { db, uid, error: null };
  } catch (e) {
    return { db: null, uid: null, error: e?.message || 'Firebase接続失敗' };
  }
};

export const CARDS = {
  // --- LR (レジェンド) ---
  wing: { id: 'wing', name: 'ウイングガンダムゼロ(EW)', type: 'UNIT', color: 'WHITE', rarity: 'LR', lv: 8, cost: 6, ap: 10, hp: 9, art: 'gundam', kw: ['先制', 'ブロッカー'], effect: 'aoe2', text: '【配備時】敵全体2ダメ。ゼロシステム稼働。' },
  rx78: { id: 'rx78', name: 'RX-78-2 ガンダム', type: 'UNIT', color: 'BLUE', rarity: 'LR', lv: 6, cost: 4, ap: 7, hp: 7, art: 'gundam', kw: ['先制'], effect: 'ping1', text: '【配備時】敵1体に1ダメ。連邦の白い悪魔。' },
  nu: { id: 'nu', name: 'νガンダム', type: 'UNIT', color: 'WHITE', rarity: 'LR', lv: 8, cost: 6, ap: 9, hp: 10, art: 'gundam', kw: ['ブロッカー'], effect: 'aoe1', text: '【配備時】敵全体1ダメ。フィン・ファンネル展開。' },
  unicorn: { id: 'unicorn', name: 'ユニコーンガンダム(NT-D)', type: 'UNIT', color: 'WHITE', rarity: 'LR', lv: 8, cost: 6, ap: 10, hp: 10, art: 'gundam', kw: ['先制', 'ブロッカー'], effect: 'heal1', text: '【配備時】シールド+1。可能性の獣。' },
  banshee: { id: 'banshee', name: 'バンシィ・ノルン', type: 'UNIT', color: 'RED', rarity: 'LR', lv: 7, cost: 5, ap: 9, hp: 8, art: 'gundam', kw: ['先制'], effect: 'ping1', text: '【配備時】敵1体に1ダメ。黒い獅子。' },
  sfreedom: { id: 'sfreedom', name: 'ストライクフリーダム', type: 'UNIT', color: 'BLUE', rarity: 'LR', lv: 8, cost: 6, ap: 10, hp: 8, art: 'gundam', kw: ['先制'], effect: 'aoe2', text: '【配備時】敵全体2ダメ。スーパードラグーン斉射。' },
  freedom: { id: 'freedom', name: 'フリーダムガンダム', type: 'UNIT', color: 'BLUE', rarity: 'LR', lv: 7, cost: 5, ap: 8, hp: 8, art: 'gundam', kw: ['ブロッカー'], effect: 'aoe1', text: '【配備時】敵全体1ダメ。ハイマットフルバースト。' },
  oo: { id: 'oo', name: 'ダブルオーライザー', type: 'UNIT', color: 'GREEN', rarity: 'LR', lv: 8, cost: 6, ap: 9, hp: 9, art: 'gundam', kw: ['先制'], effect: 'heal1', text: '【配備時】シールド+1。トランザム粒子展開。' },
  barbatos: { id: 'barbatos', name: 'バルバトスルプスレクス', type: 'UNIT', color: 'RED', rarity: 'LR', lv: 7, cost: 5, ap: 10, hp: 7, art: 'gundam', kw: ['先制'], effect: 'atkBuff2', text: '【攻撃時】AP+2。阿頼耶識リミッター解除。' },
  turna: { id: 'turna', name: '∀ガンダム', type: 'UNIT', color: 'WHITE', rarity: 'LR', lv: 8, cost: 6, ap: 9, hp: 10, art: 'gundam', kw: ['ブロッカー'], effect: 'aoe2', text: '【配備時】敵全体2ダメ。月光蝶。' },
  turnx: { id: 'turnx', name: 'ターンX', type: 'UNIT', color: 'GREEN', rarity: 'LR', lv: 8, cost: 6, ap: 10, hp: 9, art: 'gundam', kw: ['先制'], effect: 'aoe1', text: '【配備時】敵全体1ダメ。シャイニング・フィンガー。' },
  sazabi: { id: 'sazabi', name: 'サザビー', type: 'UNIT', color: 'RED', rarity: 'LR', lv: 8, cost: 6, ap: 9, hp: 10, art: 'monoeye', kw: ['ブロッカー'], effect: 'aoe1', text: '【配備時】敵全体1ダメ。総帥のファンネル。' },
  bigzam: { id: 'bigzam', name: 'ビグ・ザム', type: 'UNIT', color: 'GREEN', rarity: 'LR', lv: 8, cost: 6, ap: 8, hp: 12, art: 'monoeye', kw: ['ブロッカー'], effect: 'aoe2', text: '【配備時】敵全体2ダメ。大型MAの威圧。' },
  epyon: { id: 'epyon', name: 'ガンダムエピオン', type: 'UNIT', color: 'RED', rarity: 'LR', lv: 7, cost: 5, ap: 10, hp: 7, art: 'gundam', kw: ['先制'], effect: 'atkBuff2', text: '【攻撃時】AP+2。ヒートロッド閃光。' },
  destiny: { id: 'destiny', name: 'デスティニーガンダム', type: 'UNIT', color: 'RED', rarity: 'LR', lv: 7, cost: 5, ap: 9, hp: 8, art: 'gundam', kw: ['先制'], effect: 'ping1', text: '【配備時】敵1体に1ダメ。光の翼。' },

  // --- SR / 中堅ユニット ---
  deathscythe: { id: 'deathscythe', name: 'ガンダムデスサイズ', type: 'UNIT', color: 'GREEN', rarity: 'SR', lv: 5, cost: 3, ap: 6, hp: 5, art: 'gundam', kw: ['先制'], effect: 'none', text: 'ビームサイズで奇襲をかける。' },
  exia: { id: 'exia', name: 'ガンダムエクシア', type: 'UNIT', color: 'BLUE', rarity: 'SR', lv: 5, cost: 3, ap: 6, hp: 6, art: 'gundam', kw: ['先制'], effect: 'none', text: 'セブンソードの近接格闘機。' },
  kowloon: { id: 'kowloon', name: 'クーロンガンダム', type: 'UNIT', color: 'RED', rarity: 'SR', lv: 5, cost: 4, ap: 7, hp: 6, art: 'gundam', kw: ['先制'], effect: 'atkBuff2', text: '【攻撃時】AP+2。流派東方不敗。' },
  char_zaku: { id: 'char_zaku', name: 'シャア専用ザクII', type: 'UNIT', color: 'RED', rarity: 'SR', lv: 4, cost: 3, ap: 5, hp: 5, art: 'monoeye', kw: ['先制'], effect: 'none', text: '通常の3倍のスピードで突撃。' },
  sinanju: { id: 'sinanju', name: 'シナンジュ', type: 'UNIT', color: 'RED', rarity: 'SR', lv: 6, cost: 4, ap: 7, hp: 7, art: 'monoeye', kw: ['ブロッカー'], effect: 'ping1', text: '赤い彗星の再来。' },
  kshatriya: { id: 'kshatriya', name: 'クシャトリヤ', type: 'UNIT', color: 'GREEN', rarity: 'SR', lv: 6, cost: 4, ap: 6, hp: 8, art: 'monoeye', kw: ['ブロッカー'], effect: 'aoe1', text: '4枚のバインダーからファンネル射出。' },
  strike: { id: 'strike', name: 'エールストライクガンダム', type: 'UNIT', color: 'BLUE', rarity: 'R', lv: 4, cost: 3, ap: 5, hp: 5, art: 'gundam', kw: ['ブロッカー'], effect: 'none', text: '換装可能な万能ストライカー。' },
  heavyarms: { id: 'heavyarms', name: 'ガンダムヘビーアームズ', type: 'UNIT', color: 'GREEN', rarity: 'R', lv: 5, cost: 4, ap: 5, hp: 7, art: 'gundam', kw: [], effect: 'aoe1', text: '【配備時】敵全体1ダメ。弾幕展開。' },
  dynames: { id: 'dynames', name: 'ガンダムデュナメス', type: 'UNIT', color: 'GREEN', rarity: 'R', lv: 4, cost: 3, ap: 5, hp: 4, art: 'gundam', kw: ['先制'], effect: 'none', text: '精密狙撃で先制を奪う。' },
  gusion: { id: 'gusion', name: 'ガンダムグシオンリベイク', type: 'UNIT', color: 'WHITE', rarity: 'R', lv: 5, cost: 4, ap: 6, hp: 7, art: 'gundam', kw: ['ブロッカー'], effect: 'none', text: '重装甲で前線を支える。' },
  guncannon: { id: 'guncannon', name: 'ガンキャノン', type: 'UNIT', color: 'RED', rarity: 'R', lv: 3, cost: 2, ap: 4, hp: 5, art: 'gundam', kw: [], effect: 'ping1', text: '【配備時】敵1体に1ダメ。' },

  // --- 量産機 & ベース ---
  zaku2: { id: 'zaku2', name: 'ザクII', type: 'UNIT', color: 'GREEN', rarity: 'C', lv: 1, cost: 1, ap: 2, hp: 3, art: 'monoeye', kw: ['ブロッカー'], effect: 'none', text: 'ジオンの主力モビルスーツ。' },
  gm: { id: 'gm', name: 'ジム', type: 'UNIT', color: 'BLUE', rarity: 'C', lv: 1, cost: 1, ap: 2, hp: 3, art: 'gundam', kw: [], effect: 'none', text: '連邦の量産型MS。' },
  leo: { id: 'leo', name: 'リーオー', type: 'UNIT', color: 'GREEN', rarity: 'C', lv: 1, cost: 1, ap: 2, hp: 2, art: 'monoeye', kw: [], effect: 'none', text: 'OZの標準量産機。' },
  dagger: { id: 'dagger', name: 'ストライクダガー', type: 'UNIT', color: 'WHITE', rarity: 'C', lv: 2, cost: 1, ap: 3, hp: 2, art: 'gundam', kw: [], effect: 'none', text: '地球連合の量産機。' },
  whitebase: { id: 'whitebase', name: 'ホワイトベース', type: 'BASE', color: 'WHITE', rarity: 'SR', lv: 2, cost: 2, ap: 0, hp: 6, art: 'base', kw: [], effect: 'none', text: '【配備時】1ドロー。木馬の艦橋。' },

  // --- パイロット ---
  amuro: { id: 'amuro', name: 'アムロ・レイ', type: 'PILOT', color: 'BLUE', rarity: 'SR', lv: 2, cost: 1, ap: 3, hp: 2, art: 'pilot', kw: [], effect: 'none', text: '味方ユニット1体のAP+3/HP+2。' },
  heero: { id: 'heero', name: 'ヒイロ・ユイ', type: 'PILOT', color: 'GREEN', rarity: 'SR', lv: 2, cost: 1, ap: 4, hp: 1, art: 'pilot', kw: [], effect: 'none', text: '味方ユニット1体のAP+4/HP+1。' },
  kira: { id: 'kira', name: 'キラ・ヤマト', type: 'PILOT', color: 'BLUE', rarity: 'SR', lv: '2', cost: 1, ap: 2, hp: 3, art: 'pilot', kw: [], effect: 'none', text: '味方ユニット1体のAP+2/HP+3。' },
  setsuna: { id: 'setsuna', name: '刹那・F・セイエイ', type: 'PILOT', color: 'GREEN', rarity: 'SR', lv: 2, cost: 1, ap: 3, hp: 2, art: 'pilot', kw: [], effect: 'none', text: '味方ユニット1体のAP+3/HP+2。' },
  mikazuki: { id: 'mikazuki', name: '三日月・オーガス', type: 'PILOT', color: 'RED', rarity: 'SR', lv: 2, cost: 1, ap: 4, hp: 2, art: 'pilot', kw: [], effect: 'none', text: '味方ユニット1体のAP+4/HP+2。' },
  banagher: { id: 'banagher', name: 'バナージ・リンクス', type: 'PILOT', color: 'WHITE', rarity: 'SR', lv: 2, cost: 1, ap: 2, hp: 4, art: 'pilot', kw: [], effect: 'none', text: '味方ユニット1体のAP+2/HP+4。' },
  char: { id: 'char', name: 'シャア・アズナブル', type: 'PILOT', color: 'RED', rarity: 'SR', lv: 2, cost: 1, ap: 3, hp: 3, art: 'pilot', kw: [], effect: 'none', text: '味方ユニット1体のAP+3/HP+3。' },

  // --- コマンド ---
  cmd_beam: { id: 'cmd_beam', name: 'ハイパー・バズーカ', type: 'CMD', color: 'BLUE', rarity: 'R', lv: 2, cost: 2, ap: 0, hp: 0, art: 'cmd', kw: [], effect: 'dmg3', text: '敵ユニット1体に3ダメージ。' },
  cmd_draw: { id: 'cmd_draw', name: '溢れる慈愛', type: 'CMD', color: 'WHITE', rarity: 'SR', lv: 2, cost: 2, ap: 0, hp: 0, art: 'cmd', kw: [], effect: 'draw2', text: 'カードを2枚引く。' },
  cmd_buff: { id: 'cmd_buff', name: 'トランザム発動', type: 'CMD', color: 'GREEN', rarity: 'R', lv: 3, cost: 2, ap: 0, hp: 0, art: 'cmd', kw: [], effect: 'buffAll2', text: '味方全体のAP+2。' },
  cmd_colony: { id: 'cmd_colony', name: 'アクシズ・ショック', type: 'CMD', color: 'WHITE', rarity: 'LR', lv: 5, cost: 4, ap: 0, hp: 0, art: 'cmd', kw: [], effect: 'aoe1', text: '敵全体に1ダメ＆シールド+1。' },
  cmd_funnel: { id: 'cmd_funnel', name: 'オールレンジ攻撃', type: 'CMD', color: 'RED', rarity: 'SR', lv: 4, cost: 3, ap: 0, hp: 0, art: 'cmd', kw: [], effect: 'dmg3', text: '敵ユニット1体に3ダメージ。' },
};

export const PACKS = [
  { id: 'P1', name: '第1弾：宇宙世紀の軌跡', cost: 300, color: 'from-sky-600 to-indigo-700', desc: 'RX-78-2 / ν / ユニコーン / サザビー 収録' },
  { id: 'P2', name: '第2弾：SEED・00・鉄血', cost: 300, color: 'from-emerald-600 to-teal-700', desc: 'ストフリ / ダブルオー / バルバトス 収録' },
  { id: 'P3', name: '第3弾：月光蝶・G', cost: 300, color: 'from-purple-600 to-pink-700', desc: '∀ / ターンX / クーロン / デスサイズ 収録' },
  { id: 'P4', name: '第4弾：ライバル＆エース集結', cost: 500, color: 'from-rose-600 to-amber-600', desc: 'LR出現率UP！エピオン / デスティニー 収録' },
];

const build50 = (baseIds) => {
  const out = [];
  while (out.length < 50) {
    for (const id of baseIds) {
      out.push(id);
      if (out.length >= 50) break;
    }
  }
  return out;
};

export const STARTER_DECKS = [
  { id: 'deck_wing', name: '緑白ウイングゼロデッキ', cards: build50(['wing', 'heero', 'cmd_draw', 'leo', 'zaku2', 'deathscythe', 'heavyarms', 'whitebase']) },
  { id: 'deck_uc', name: '青白ユニコーン＆νデッキ', cards: build50(['nu', 'unicorn', 'rx78', 'amuro', 'banagher', 'gm', 'cmd_beam', 'whitebase']) },
  { id: 'deck_seed', name: '青赤SEED運命デッキ', cards: build50(['sfreedom', 'freedom', 'destiny', 'kira', 'strike', 'dagger', 'cmd_buff', 'cmd_beam']) },
  { id: 'deck_zeon', name: '赤緑シャア＆ネオジオンデッキ', cards: build50(['sazabi', 'char_zaku', 'sinanju', 'kshatriya', 'char', 'zaku2', 'bigzam', 'cmd_funnel']) },
];

export const rollPack = (packId) => {
  const pool = Object.values(CARDS);
  const lrPool = pool.filter((c) => c.rarity === 'LR');
  const srPool = pool.filter((c) => c.rarity === 'SR');
  const lrRate = packId === 'P4' ? 0.22 : 0.12;
  const out = [];
  for (let i = 0; i < 5; i++) {
    const r = Math.random();
    if (i === 4 && r < lrRate * 2) out.push(lrPool[Math.floor(Math.random() * lrPool.length)]);
    else if (r < lrRate) out.push(lrPool[Math.floor(Math.random() * lrPool.length)]);
    else if (r < lrRate + 0.3) out.push(srPool[Math.floor(Math.random() * srPool.length)]);
    else out.push(pool[Math.floor(Math.random() * pool.length)]);
  }
  return out;
};

const SAVE_KEY = 'gcg_sim_save_v1';

export const loadSaveData = () => {
  try {
    const raw = localStorage.getItem(SAVE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      return {
        gp: typeof parsed.gp === 'number' ? parsed.gp : 1500,
        inventory: parsed.inventory || Object.fromEntries(Object.keys(CARDS).map((k) => [k, 2])),
        customDecks: Array.isArray(parsed.customDecks) ? parsed.customDecks : [],
        usedCodes: Array.isArray(parsed.usedCodes) ? parsed.usedCodes : [],
        playerId: parsed.playerId || '',
        playerName: parsed.playerName || 'パイロット',
        friends: Array.isArray(parsed.friends) ? parsed.friends : [],
      };
    }
  } catch {}
  return {
    gp: 1500,
    inventory: Object.fromEntries(Object.keys(CARDS).map((k) => [k, 2])),
    customDecks: [],
    usedCodes: [],
    playerId: '',
    playerName: 'パイロット',
    friends: [],
  };
};

export const persistSaveData = (data) => {
  try {
    localStorage.setItem(SAVE_KEY, JSON.stringify(data));
  } catch {}
};
