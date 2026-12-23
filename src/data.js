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
  // =========================================================
  // 第1弾：ガンダム系（franchise: 'GUNDAM'）
  // =========================================================
  wing: { id: 'wing', franchise: 'GUNDAM', name: 'ウイングガンダムゼロ(EW)', type: 'UNIT', color: 'WHITE', rarity: 'LR', lv: 8, cost: 6, ap: 10, hp: 9, art: 'gundam', kw: ['先制', 'ブロッカー'], effect: 'aoe2', text: '【配備時】敵全体2ダメ。ゼロシステム稼働。' },
  rx78: { id: 'rx78', franchise: 'GUNDAM', name: 'RX-78-2 ガンダム', type: 'UNIT', color: 'BLUE', rarity: 'LR', lv: 6, cost: 4, ap: 7, hp: 7, art: 'gundam', kw: ['先制'], effect: 'ping1', text: '【配備時】敵1体に1ダメ。連邦の白い悪魔。' },
  nu: { id: 'nu', franchise: 'GUNDAM', name: 'νガンダム', type: 'UNIT', color: 'WHITE', rarity: 'LR', lv: 8, cost: 6, ap: 9, hp: 10, art: 'gundam', kw: ['ブロッカー'], effect: 'aoe1', text: '【配備時】敵全体1ダメ。フィン・ファンネル展開。' },
  unicorn: { id: 'unicorn', franchise: 'GUNDAM', name: 'ユニコーンガンダム(NT-D)', type: 'UNIT', color: 'WHITE', rarity: 'LR', lv: 8, cost: 6, ap: 10, hp: 10, art: 'gundam', kw: ['先制', 'ブロッカー'], effect: 'heal1', text: '【配備時】シールド+1。可能性の獣。' },
  banshee: { id: 'banshee', franchise: 'GUNDAM', name: 'バンシィ・ノルン', type: 'UNIT', color: 'RED', rarity: 'LR', lv: 7, cost: 5, ap: 9, hp: 8, art: 'gundam', kw: ['先制'], effect: 'ping1', text: '【配備時】敵1体に1ダメ。黒い獅子。' },
  sfreedom: { id: 'sfreedom', franchise: 'GUNDAM', name: 'ストライクフリーダム', type: 'UNIT', color: 'BLUE', rarity: 'LR', lv: 8, cost: 6, ap: 10, hp: 8, art: 'gundam', kw: ['先制'], effect: 'aoe2', text: '【配備時】敵全体2ダメ。スーパードラグーン斉射。' },
  freedom: { id: 'freedom', franchise: 'GUNDAM', name: 'フリーダムガンダム', type: 'UNIT', color: 'BLUE', rarity: 'LR', lv: 7, cost: 5, ap: 8, hp: 8, art: 'gundam', kw: ['ブロッカー'], effect: 'aoe1', text: '【配備時】敵全体1ダメ。ハイマットフルバースト。' },
  oo: { id: 'oo', franchise: 'GUNDAM', name: 'ダブルオーライザー', type: 'UNIT', color: 'GREEN', rarity: 'LR', lv: 8, cost: 6, ap: 9, hp: 9, art: 'gundam', kw: ['先制'], effect: 'heal1', text: '【配備時】シールド+1。トランザム粒子展開。' },
  barbatos: { id: 'barbatos', franchise: 'GUNDAM', name: 'バルバトスルプスレクス', type: 'UNIT', color: 'RED', rarity: 'LR', lv: 7, cost: 5, ap: 10, hp: 7, art: 'gundam', kw: ['先制'], effect: 'atkBuff2', text: '【攻撃時】AP+2。阿頼耶識リミッター解除。' },
  turna: { id: 'turna', franchise: 'GUNDAM', name: '∀ガンダム', type: 'UNIT', color: 'WHITE', rarity: 'LR', lv: 8, cost: 6, ap: 9, hp: 10, art: 'gundam', kw: ['ブロッカー'], effect: 'aoe2', text: '【配備時】敵全体2ダメ。月光蝶。' },
  turnx: { id: 'turnx', franchise: 'GUNDAM', name: 'ターンX', type: 'UNIT', color: 'GREEN', rarity: 'LR', lv: 8, cost: 6, ap: 10, hp: 9, art: 'gundam', kw: ['先制'], effect: 'aoe1', text: '【配備時】敵全体1ダメ。シャイニング・フィンガー。' },
  sazabi: { id: 'sazabi', franchise: 'GUNDAM', name: 'サザビー', type: 'UNIT', color: 'RED', rarity: 'LR', lv: 8, cost: 6, ap: 9, hp: 10, art: 'monoeye', kw: ['ブロッカー'], effect: 'aoe1', text: '【配備時】敵全体1ダメ。総帥のファンネル。' },
  bigzam: { id: 'bigzam', franchise: 'GUNDAM', name: 'ビグ・ザム', type: 'UNIT', color: 'GREEN', rarity: 'LR', lv: 8, cost: 6, ap: 8, hp: 12, art: 'monoeye', kw: ['ブロッカー'], effect: 'aoe2', text: '【配備時】敵全体2ダメ。大型MAの威圧。' },
  epyon: { id: 'epyon', franchise: 'GUNDAM', name: 'ガンダムエピオン', type: 'UNIT', color: 'RED', rarity: 'LR', lv: 7, cost: 5, ap: 10, hp: 7, art: 'gundam', kw: ['先制'], effect: 'atkBuff2', text: '【攻撃時】AP+2。ヒートロッド閃光。' },
  destiny: { id: 'destiny', franchise: 'GUNDAM', name: 'デスティニーガンダム', type: 'UNIT', color: 'RED', rarity: 'LR', lv: 7, cost: 5, ap: 9, hp: 8, art: 'gundam', kw: ['先制'], effect: 'ping1', text: '【配備時】敵1体に1ダメ。光の翼。' },

  deathscythe: { id: 'deathscythe', franchise: 'GUNDAM', name: 'ガンダムデスサイズ', type: 'UNIT', color: 'GREEN', rarity: 'SR', lv: 5, cost: 3, ap: 6, hp: 5, art: 'gundam', kw: ['先制'], effect: 'none', text: 'ビームサイズで奇襲をかける。' },
  exia: { id: 'exia', franchise: 'GUNDAM', name: 'ガンダムエクシア', type: 'UNIT', color: 'BLUE', rarity: 'SR', lv: 5, cost: 3, ap: 6, hp: 6, art: 'gundam', kw: ['先制'], effect: 'none', text: 'セブンソードの近接格闘機。' },
  kowloon: { id: 'kowloon', franchise: 'GUNDAM', name: 'クーロンガンダム', type: 'UNIT', color: 'RED', rarity: 'SR', lv: 5, cost: 4, ap: 7, hp: 6, art: 'gundam', kw: ['先制'], effect: 'atkBuff2', text: '【攻撃時】AP+2。流派東方不敗。' },
  char_zaku: { id: 'char_zaku', franchise: 'GUNDAM', name: 'シャア専用ザクII', type: 'UNIT', color: 'RED', rarity: 'SR', lv: 4, cost: 3, ap: 5, hp: 5, art: 'monoeye', kw: ['先制'], effect: 'none', text: '通常の3倍のスピードで突撃。' },
  sinanju: { id: 'sinanju', franchise: 'GUNDAM', name: 'シナンジュ', type: 'UNIT', color: 'RED', rarity: 'SR', lv: 6, cost: 4, ap: 7, hp: 7, art: 'monoeye', kw: ['ブロッカー'], effect: 'ping1', text: '赤い彗星の再来。' },
  kshatriya: { id: 'kshatriya', franchise: 'GUNDAM', name: 'クシャトリヤ', type: 'UNIT', color: 'GREEN', rarity: 'SR', lv: 6, cost: 4, ap: 6, hp: 8, art: 'monoeye', kw: ['ブロッカー'], effect: 'aoe1', text: '4枚のバインダーからファンネル射出。' },
  strike: { id: 'strike', franchise: 'GUNDAM', name: 'エールストライクガンダム', type: 'UNIT', color: 'BLUE', rarity: 'R', lv: 4, cost: 3, ap: 5, hp: 5, art: 'gundam', kw: ['ブロッカー'], effect: 'none', text: '換装可能な万能ストライカー。' },
  heavyarms: { id: 'heavyarms', franchise: 'GUNDAM', name: 'ガンダムヘビーアームズ', type: 'UNIT', color: 'GREEN', rarity: 'R', lv: 5, cost: 4, ap: 5, hp: 7, art: 'gundam', kw: [], effect: 'aoe1', text: '【配備時】敵全体1ダメ。弾幕展開。' },
  dynames: { id: 'dynames', franchise: 'GUNDAM', name: 'ガンダムデュナメス', type: 'UNIT', color: 'GREEN', rarity: 'R', lv: 4, cost: 3, ap: 5, hp: 4, art: 'gundam', kw: ['先制'], effect: 'none', text: '精密狙撃で先制を奪う。' },
  gusion: { id: 'gusion', franchise: 'GUNDAM', name: 'ガンダムグシオンリベイク', type: 'UNIT', color: 'WHITE', rarity: 'R', lv: 5, cost: 4, ap: 6, hp: 7, art: 'gundam', kw: ['ブロッカー'], effect: 'none', text: '重装甲で前線を支える。' },
  guncannon: { id: 'guncannon', franchise: 'GUNDAM', name: 'ガンキャノン', type: 'UNIT', color: 'RED', rarity: 'R', lv: 3, cost: 2, ap: 4, hp: 5, art: 'gundam', kw: [], effect: 'ping1', text: '【配備時】敵1体に1ダメ。' },
  zaku2: { id: 'zaku2', franchise: 'GUNDAM', name: 'ザクII', type: 'UNIT', color: 'GREEN', rarity: 'C', lv: 1, cost: 1, ap: 2, hp: 3, art: 'monoeye', kw: ['ブロッカー'], effect: 'none', text: 'ジオンの主力モビルスーツ。' },
  gm: { id: 'gm', franchise: 'GUNDAM', name: 'ジム', type: 'UNIT', color: 'BLUE', rarity: 'C', lv: 1, cost: 1, ap: 2, hp: 3, art: 'gundam', kw: [], effect: 'none', text: '連邦の量産型MS。' },
  leo: { id: 'leo', franchise: 'GUNDAM', name: 'リーオー', type: 'UNIT', color: 'GREEN', rarity: 'C', lv: 1, cost: 1, ap: 2, hp: 2, art: 'monoeye', kw: [], effect: 'none', text: 'OZの標準量産機。' },
  dagger: { id: 'dagger', franchise: 'GUNDAM', name: 'ストライクダガー', type: 'UNIT', color: 'WHITE', rarity: 'C', lv: 2, cost: 1, ap: 3, hp: 2, art: 'gundam', kw: [], effect: 'none', text: '地球連合の量産機。' },
  whitebase: { id: 'whitebase', franchise: 'GUNDAM', name: 'ホワイトベース', type: 'BASE', color: 'WHITE', rarity: 'SR', lv: 2, cost: 2, ap: 0, hp: 6, art: 'base', kw: [], effect: 'none', text: '【配備時】1ドロー。木馬の艦橋。' },

  amuro: { id: 'amuro', franchise: 'GUNDAM', name: 'アムロ・レイ', type: 'PILOT', color: 'BLUE', rarity: 'SR', lv: 2, cost: 1, ap: 3, hp: 2, art: 'pilot', kw: [], linkUnits: ['rx78', 'nu'], effect: 'none', text: 'AP+3/HP+2。【リンク: ガンダム/ν】即行動！' },
  heero: { id: 'heero', franchise: 'GUNDAM', name: 'ヒイロ・ユイ', type: 'PILOT', color: 'GREEN', rarity: 'SR', lv: 2, cost: 1, ap: 4, hp: 1, art: 'pilot', kw: [], linkUnits: ['wing'], effect: 'none', text: 'AP+4/HP+1。【リンク: ウイングゼロ】即行動！' },
  kira: { id: 'kira', franchise: 'GUNDAM', name: 'キラ・ヤマト', type: 'PILOT', color: 'BLUE', rarity: 'SR', lv: 2, cost: 1, ap: 2, hp: 3, art: 'pilot', kw: [], linkUnits: ['strike', 'freedom', 'sfreedom'], effect: 'none', text: 'AP+2/HP+3。【リンク: ストライク/フリーダム系】即行動！' },
  setsuna: { id: 'setsuna', franchise: 'GUNDAM', name: '刹那・F・セイエイ', type: 'PILOT', color: 'GREEN', rarity: 'SR', lv: 2, cost: 1, ap: 3, hp: 2, art: 'pilot', kw: [], linkUnits: ['exia', 'oo'], effect: 'none', text: 'AP+3/HP+2。【リンク: エクシア/00】即行動！' },
  mikazuki: { id: 'mikazuki', franchise: 'GUNDAM', name: '三日月・オーガス', type: 'PILOT', color: 'RED', rarity: 'SR', lv: 2, cost: 1, ap: 4, hp: 2, art: 'pilot', kw: [], linkUnits: ['barbatos'], effect: 'none', text: 'AP+4/HP+2。【リンク: バルバトス】即行動！' },
  banagher: { id: 'banagher', franchise: 'GUNDAM', name: 'バナージ・リンクス', type: 'PILOT', color: 'WHITE', rarity: 'SR', lv: 2, cost: 1, ap: 2, hp: 4, art: 'pilot', kw: [], linkUnits: ['unicorn'], effect: 'none', text: 'AP+2/HP+4。【リンク: ユニコーン】即行動！' },
  char: { id: 'char', franchise: 'GUNDAM', name: 'シャア・アズナブル', type: 'PILOT', color: 'RED', rarity: 'SR', lv: 2, cost: 1, ap: 3, hp: 3, art: 'pilot', kw: [], linkUnits: ['char_zaku', 'sazabi'], effect: 'none', text: 'AP+3/HP+3。【リンク: シャア専用ザク/サザビー】即行動！' },

  cmd_beam: { id: 'cmd_beam', franchise: 'GUNDAM', name: 'ハイパー・バズーカ', type: 'CMD', color: 'BLUE', rarity: 'R', lv: 2, cost: 2, ap: 0, hp: 0, art: 'cmd', kw: [], effect: 'dmg3', text: '敵1体に3ダメージ。' },
  cmd_draw: { id: 'cmd_draw', franchise: 'GUNDAM', name: '溢れる慈愛', type: 'CMD', color: 'WHITE', rarity: 'SR', lv: 2, cost: 2, ap: 0, hp: 0, art: 'cmd', kw: [], effect: 'draw2', text: 'カードを2枚引く。' },
  cmd_buff: { id: 'cmd_buff', franchise: 'GUNDAM', name: 'トランザム発動', type: 'CMD', color: 'GREEN', rarity: 'R', lv: 3, cost: 2, ap: 0, hp: 0, art: 'cmd', kw: [], effect: 'buffAll2', text: '味方全体のAP+2。' },
  cmd_colony: { id: 'cmd_colony', franchise: 'GUNDAM', name: 'アクシズ・ショック', type: 'CMD', color: 'WHITE', rarity: 'LR', lv: 5, cost: 4, ap: 0, hp: 0, art: 'cmd', kw: [], effect: 'aoe1', text: '敵全体に1ダメ＆シールド+1。' },
  cmd_funnel: { id: 'cmd_funnel', franchise: 'GUNDAM', name: 'オールレンジ攻撃', type: 'CMD', color: 'RED', rarity: 'SR', lv: 4, cost: 3, ap: 0, hp: 0, art: 'cmd', kw: [], effect: 'dmg3', text: '敵1体に3ダメージ。' },

  // =========================================================
  // 第2弾：ポケモン系（コスト微増・1進化3エネ / 2進化7エネ）
  // =========================================================
  pk_mewtwo: { id: 'pk_mewtwo', franchise: 'POKEMON', name: 'ミュウツー', type: 'UNIT', color: 'WHITE', rarity: 'LR', lv: 8, cost: 7, ap: 10, hp: 9, art: 'gundam', kw: ['先制'], effect: 'aoe2', text: '【配備時】敵全体2ダメ。最強のエスパー。' },
  pk_satoshi: { id: 'pk_satoshi', franchise: 'POKEMON', name: 'サトシ', type: 'PILOT', color: 'RED', rarity: 'LR', lv: 3, cost: 2, ap: 3, hp: 3, art: 'pilot', kw: [], linkAllPokemon: true, effect: 'none', text: 'AP+3/HP+3。【リンク: 全ポケモン】即行動！' },
  pk_masterball: { id: 'pk_masterball', franchise: 'POKEMON', name: 'マスターボール', type: 'CMD', color: 'WHITE', rarity: 'LR', lv: 8, cost: 8, ap: 0, hp: 0, art: 'cmd', kw: [], effect: 'ballAll3', text: '敵全体3ダメ。撃破した敵を全て自分の場に出す。' },

  pk_magikarp: {
    id: 'pk_magikarp', franchise: 'POKEMON', name: 'コイキング', type: 'UNIT', color: 'BLUE', rarity: 'SR', lv: 2, cost: 2, ap: 0, hp: 2, art: 'monoeye', kw: [], effect: 'none',
    evo: { at: 3, name: 'ギャラドス', ap: 9, hp: 9, kw: ['先制'] },
    text: '【進化】エネ3でギャラドス(AP9/HP9)へ！',
  },
  pk_dratini: {
    id: 'pk_dratini', franchise: 'POKEMON', name: 'ミニリュウ', type: 'UNIT', color: 'WHITE', rarity: 'SR', lv: 2, cost: 2, ap: 2, hp: 3, art: 'gundam', kw: [], effect: 'none',
    evo: { at: 3, name: 'ハクリュー', ap: 5, hp: 6, kw: ['先制'], next: { at: 7, name: 'カイリュー', ap: 10, hp: 10, kw: ['先制', 'ブロッカー'] } },
    text: '【進化】エネ3でハクリュー／エネ7でカイリュー。',
  },
  pk_snorlax: { id: 'pk_snorlax', franchise: 'POKEMON', name: 'カビゴン', type: 'UNIT', color: 'WHITE', rarity: 'SR', lv: 6, cost: 5, ap: 6, hp: 12, art: 'monoeye', kw: ['ブロッカー'], effect: 'heal1', text: '【配備時】シールド+1。超耐久ブロッカー。' },
  pk_scyther: { id: 'pk_scyther', franchise: 'POKEMON', name: 'ストライク', type: 'UNIT', color: 'GREEN', rarity: 'SR', lv: 5, cost: 4, ap: 7, hp: 5, art: 'gundam', kw: ['先制'], effect: 'atkBuff2', text: '【攻撃時】AP+2。先制カマ斬撃。' },
  pk_lapras: { id: 'pk_lapras', franchise: 'POKEMON', name: 'ラプラス', type: 'UNIT', color: 'BLUE', rarity: 'SR', lv: 6, cost: 5, ap: 6, hp: 9, art: 'gundam', kw: ['ブロッカー'], effect: 'heal1', text: '【配備時】シールド+1。攻守の要。' },
  pk_zapdos: { id: 'pk_zapdos', franchise: 'POKEMON', name: 'サンダー', type: 'UNIT', color: 'WHITE', rarity: 'SR', lv: 7, cost: 6, ap: 8, hp: 7, art: 'gundam', kw: ['先制'], effect: 'aoe1', text: '【配備時】敵全体1ダメ。雷の鳥。' },
  pk_articuno: { id: 'pk_articuno', franchise: 'POKEMON', name: 'フリーザー', type: 'UNIT', color: 'BLUE', rarity: 'SR', lv: 7, cost: 6, ap: 7, hp: 8, art: 'gundam', kw: ['ブロッカー'], effect: 'ping1', text: '【配備時】敵1体に1ダメ。氷の鳥。' },
  pk_moltres: { id: 'pk_moltres', franchise: 'POKEMON', name: 'ファイヤー', type: 'UNIT', color: 'RED', rarity: 'SR', lv: 7, cost: 6, ap: 9, hp: 7, art: 'gundam', kw: ['先制'], effect: 'atkBuff2', text: '【攻撃時】AP+2。炎の鳥。' },
  pk_hyperball: { id: 'pk_hyperball', franchise: 'POKEMON', name: 'ハイパーボール', type: 'CMD', color: 'RED', rarity: 'SR', lv: 4, cost: 5, ap: 0, hp: 0, art: 'cmd', kw: [], effect: 'ball3', text: '敵1体に3ダメ。撃破したら自分の場に出す。' },

  pk_eevee: {
    id: 'pk_eevee', franchise: 'POKEMON', name: 'イーブイ', type: 'UNIT', color: 'WHITE', rarity: 'R', lv: 2, cost: 2, ap: 2, hp: 3, art: 'gundam', kw: [], effect: 'none',
    evo: { at: 3, name: 'シャワーズ', ap: 6, hp: 8, kw: ['ブロッカー'] },
    text: '【進化】エネ3でシャワーズへ！',
  },
  pk_abra: {
    id: 'pk_abra', franchise: 'POKEMON', name: 'ケーシィ', type: 'UNIT', color: 'WHITE', rarity: 'R', lv: 2, cost: 2, ap: 2, hp: 2, art: 'gundam', kw: [], effect: 'ping1',
    evo: { at: 3, name: 'ユンゲラー', ap: 5, hp: 4, kw: ['先制'], next: { at: 7, name: 'フーディン', ap: 9, hp: 7, kw: ['先制'] } },
    text: '【進化】エネ3でユンゲラー／エネ7でフーディン。',
  },
  pk_machop: {
    id: 'pk_machop', franchise: 'POKEMON', name: 'ワンリキー', type: 'UNIT', color: 'RED', rarity: 'R', lv: 2, cost: 2, ap: 3, hp: 3, art: 'monoeye', kw: [], effect: 'none',
    evo: { at: 3, name: 'ゴーリキー', ap: 6, hp: 6, kw: [], next: { at: 7, name: 'カイリキー', ap: 10, hp: 9, kw: ['先制'] } },
    text: '【進化】エネ3でゴーリキー／エネ7でカイリキー。',
  },
  pk_gastly: {
    id: 'pk_gastly', franchise: 'POKEMON', name: 'ゴース', type: 'UNIT', color: 'RED', rarity: 'R', lv: 2, cost: 2, ap: 3, hp: 2, art: 'monoeye', kw: ['先制'], effect: 'none',
    evo: { at: 3, name: 'ゴースト', ap: 5, hp: 4, kw: ['先制'], next: { at: 7, name: 'ゲンガー', ap: 9, hp: 7, kw: ['先制'] } },
    text: '【進化】エネ3でゴースト／エネ7でゲンガー。',
  },
  pk_superball: { id: 'pk_superball', franchise: 'POKEMON', name: 'スーパーボール', type: 'CMD', color: 'BLUE', rarity: 'R', lv: 3, cost: 4, ap: 0, hp: 0, art: 'cmd', kw: [], effect: 'ball2', text: '敵1体に2ダメ。撃破したら自分の場に出す。' },
  pk_green: { id: 'pk_green', franchise: 'POKEMON', name: 'グリーン', type: 'PILOT', color: 'GREEN', rarity: 'R', lv: 2, cost: 2, ap: 2, hp: 3, art: 'pilot', kw: [], linkUnits: ['pk_bulbasaur'], effect: 'none', text: 'AP+2/HP+3。【リンク: フシギダネ系】即行動！' },
  pk_red: { id: 'pk_red', franchise: 'POKEMON', name: 'レッド', type: 'PILOT', color: 'RED', rarity: 'R', lv: 2, cost: 2, ap: 4, hp: 1, art: 'pilot', kw: [], linkUnits: ['pk_charmander'], effect: 'none', text: 'AP+4/HP+1。【リンク: ヒトカゲ系】即行動！' },
  pk_blue: { id: 'pk_blue', franchise: 'POKEMON', name: 'ブルー', type: 'PILOT', color: 'BLUE', rarity: 'R', lv: 2, cost: 2, ap: 3, hp: 2, art: 'pilot', kw: [], linkUnits: ['pk_squirtle'], effect: 'none', text: 'AP+3/HP+2。【リンク: ゼニガメ系】即行動！' },

  pk_bulbasaur: {
    id: 'pk_bulbasaur', franchise: 'POKEMON', name: 'フシギダネ', type: 'UNIT', color: 'GREEN', rarity: 'C', lv: 2, cost: 2, ap: 2, hp: 3, art: 'gundam', kw: [], effect: 'none',
    evo: { at: 3, name: 'フシギソウ', ap: 5, hp: 6, kw: [], next: { at: 7, name: 'フシギバナ', ap: 8, hp: 10, kw: ['ブロッカー'] } },
    text: '【進化】エネ3でフシギソウ／エネ7でフシギバナ。',
  },
  pk_charmander: {
    id: 'pk_charmander', franchise: 'POKEMON', name: 'ヒトカゲ', type: 'UNIT', color: 'RED', rarity: 'C', lv: 2, cost: 2, ap: 3, hp: 2, art: 'gundam', kw: [], effect: 'none',
    evo: { at: 3, name: 'リザード', ap: 6, hp: 5, kw: ['先制'], next: { at: 7, name: 'リザードン', ap: 10, hp: 8, kw: ['先制'] } },
    text: '【進化】エネ3でリザード／エネ7でリザードン。',
  },
  pk_squirtle: {
    id: 'pk_squirtle', franchise: 'POKEMON', name: 'ゼニガメ', type: 'UNIT', color: 'BLUE', rarity: 'C', lv: 2, cost: 2, ap: 2, hp: 4, art: 'gundam', kw: ['ブロッカー'], effect: 'none',
    evo: { at: 3, name: 'カメール', ap: 5, hp: 7, kw: ['ブロッカー'], next: { at: 7, name: 'カメックス', ap: 8, hp: 11, kw: ['ブロッカー'] } },
    text: '【進化】エネ3でカメール／エネ7でカメックス。',
  },
  pk_pidgey: {
    id: 'pk_pidgey', franchise: 'POKEMON', name: 'ポッポ', type: 'UNIT', color: 'WHITE', rarity: 'C', lv: 2, cost: 2, ap: 2, hp: 2, art: 'gundam', kw: [], effect: 'none',
    evo: { at: 3, name: 'ピジョン', ap: 4, hp: 4, kw: ['先制'], next: { at: 7, name: 'ピジョット', ap: 7, hp: 7, kw: ['先制'] } },
    text: '【進化】エネ3でピジョン／エネ7でピジョット。',
  },
  pk_rattata: {
    id: 'pk_rattata', franchise: 'POKEMON', name: 'コラッタ', type: 'UNIT', color: 'WHITE', rarity: 'C', lv: 2, cost: 2, ap: 2, hp: 2, art: 'monoeye', kw: ['先制'], effect: 'none',
    evo: { at: 3, name: 'ラッタ', ap: 5, hp: 5, kw: ['先制'] },
    text: '【進化】エネ3でラッタ(AP5/HP5)。',
  },
  pk_caterpie: {
    id: 'pk_caterpie', franchise: 'POKEMON', name: 'キャタピー', type: 'UNIT', color: 'GREEN', rarity: 'C', lv: 2, cost: 2, ap: 1, hp: 2, art: 'monoeye', kw: [], effect: 'none',
    evo: { at: 3, name: 'トランセル', ap: 2, hp: 6, kw: ['ブロッカー'], next: { at: 7, name: 'バタフリー', ap: 6, hp: 7, kw: ['先制'] } },
    text: '【進化】エネ3でトランセル／エネ7でバタフリー。',
  },
  pk_pikachu: {
    id: 'pk_pikachu', franchise: 'POKEMON', name: 'ピカチュウ', type: 'UNIT', color: 'WHITE', rarity: 'C', lv: 2, cost: 2, ap: 3, hp: 2, art: 'gundam', kw: ['先制'], effect: 'none',
    evo: { at: 3, name: 'ライチュウ', ap: 7, hp: 6, kw: ['先制'] },
    text: '【進化】エネ3でライチュウ(AP7/HP6)。',
  },
  pk_geodude: {
    id: 'pk_geodude', franchise: 'POKEMON', name: 'イシツブテ', type: 'UNIT', color: 'RED', rarity: 'C', lv: 2, cost: 2, ap: 2, hp: 4, art: 'monoeye', kw: ['ブロッカー'], effect: 'none',
    evo: { at: 3, name: 'ゴローン', ap: 4, hp: 7, kw: ['ブロッカー'], next: { at: 7, name: 'ゴローニャ', ap: 7, hp: 11, kw: ['ブロッカー'] } },
    text: '【進化】エネ3でゴローン／エネ7でゴローニャ。',
  },
  pk_slowpoke: {
    id: 'pk_slowpoke', franchise: 'POKEMON', name: 'ヤドン', type: 'UNIT', color: 'BLUE', rarity: 'C', lv: 2, cost: 2, ap: 1, hp: 4, art: 'monoeye', kw: [], effect: 'heal1',
    evo: { at: 3, name: 'ヤドラン', ap: 5, hp: 8, kw: ['ブロッカー'] },
    text: '【配備時】シールド+1。エネ3でヤドラン。',
  },
  pk_monsterball: { id: 'pk_monsterball', franchise: 'POKEMON', name: 'モンスターボール', type: 'CMD', color: 'WHITE', rarity: 'C', lv: 2, cost: 3, ap: 0, hp: 0, art: 'cmd', kw: [], effect: 'ball1', text: '敵1体に1ダメ。撃破したら自分の場に出す。' },
  pk_center: { id: 'pk_center', franchise: 'POKEMON', name: 'ポケモンセンター', type: 'BASE', color: 'WHITE', rarity: 'SR', lv: 2, cost: 2, ap: 0, hp: 6, art: 'base', kw: [], effect: 'none', text: '【配備時】1ドロー。回復の拠点。' },

  // =========================================================
  // オーナー専用ボーナスパック限定（別バージョン5枚・元ステ準拠）
  // =========================================================
  pk_satoshi_pikachu: { id: 'pk_satoshi_pikachu', franchise: 'POKEMON', bonusOnly: true, name: 'サトシ [SP]', type: 'PILOT', color: 'RED', rarity: 'LR', lv: 3, cost: 2, ap: 3, hp: 3, art: 'pilot', kw: [], linkAllPokemon: true, effect: 'none', text: '【ボーナス限定】AP+3/HP+3。【リンク: 全ポケモン】即行動！' },
  pk_charizard_vs_mewtwo: { id: 'pk_charizard_vs_mewtwo', franchise: 'POKEMON', bonusOnly: true, name: 'ミュウツー [SP]', type: 'UNIT', color: 'WHITE', rarity: 'LR', lv: 8, cost: 7, ap: 10, hp: 9, art: 'gundam', kw: ['先制'], effect: 'aoe2', text: '【ボーナス限定】【配備時】敵全体2ダメ。最強のエスパー。' },
  pk_snorlax_v2: { id: 'pk_snorlax_v2', franchise: 'POKEMON', bonusOnly: true, name: 'カビゴン [SP]', type: 'UNIT', color: 'WHITE', rarity: 'SR', lv: 6, cost: 5, ap: 6, hp: 12, art: 'monoeye', kw: ['ブロッカー'], effect: 'heal1', text: '【ボーナス限定】【配備時】シールド+1。超耐久ブロッカー。' },
  pk_gyarados_v2: { id: 'pk_gyarados_v2', franchise: 'POKEMON', bonusOnly: true, name: 'ギャラドス [SP]', type: 'UNIT', color: 'BLUE', rarity: 'SR', lv: 2, cost: 2, ap: 0, hp: 2, art: 'monoeye', kw: [], effect: 'none', evo: { at: 3, name: 'ギャラドス', ap: 9, hp: 9, kw: ['先制'] }, text: '【ボーナス限定】エネ3でギャラドス(AP9/HP9)へ！' },
  pk_dragonite_v2: { id: 'pk_dragonite_v2', franchise: 'POKEMON', bonusOnly: true, name: 'カイリュー [SP]', type: 'UNIT', color: 'WHITE', rarity: 'SR', lv: 2, cost: 2, ap: 2, hp: 3, art: 'gundam', kw: [], effect: 'none', evo: { at: 3, name: 'ハクリュー', ap: 5, hp: 6, kw: ['先制'], next: { at: 7, name: 'カイリュー', ap: 10, hp: 10, kw: ['先制', 'ブロッカー'] } }, text: '【ボーナス限定】エネ3でハクリュー／エネ7でカイリュー。' },
};

export const BONUS_CARD_IDS = [
  'pk_satoshi_pikachu',
  'pk_charizard_vs_mewtwo',
  'pk_snorlax_v2',
  'pk_gyarados_v2',
  'pk_dragonite_v2',
];

export const PACKS = [
  {
    id: 'GUNDAM',
    name: '第1弾：ガンダム ALL STARS',
    cost: 300,
    color: 'from-sky-600 via-indigo-700 to-purple-800',
    desc: 'ガンダム系のみ収録｜N 80% / R 15% / SR 4% / LR 1%',
  },
  {
    id: 'POKEMON',
    name: '第2弾：カントーの冒険（ポケモン）',
    cost: 300,
    color: 'from-amber-500 via-red-600 to-rose-700',
    desc: 'ポケモン・進化・ボール捕獲収録｜N 80% / R 15% / SR 4% / LR 1%',
  },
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
  { id: 'deck_wing', name: '【ガンダム】緑白ウイングゼロ', cards: build50(['wing', 'heero', 'cmd_draw', 'leo', 'zaku2', 'deathscythe', 'heavyarms', 'whitebase']) },
  { id: 'deck_uc', name: '【ガンダム】青白ユニコーン＆ν', cards: build50(['nu', 'unicorn', 'rx78', 'amuro', 'banagher', 'gm', 'cmd_beam', 'whitebase']) },
  { id: 'deck_pk_kanto', name: '【ポケモン】カントー御三家＆サトシ', cards: build50(['pk_bulbasaur', 'pk_charmander', 'pk_squirtle', 'pk_green', 'pk_red', 'pk_blue', 'pk_satoshi', 'pk_pikachu', 'pk_monsterball', 'pk_superball', 'pk_hyperball', 'pk_masterball', 'pk_mewtwo', 'pk_center']) },
];

export const rollPack = (packId = 'GUNDAM') => {
  const pool = Object.values(CARDS).filter((c) => c.franchise === packId && !c.bonusOnly);
  const nPool = pool.filter((c) => c.rarity === 'C' || c.rarity === 'N');
  const rPool = pool.filter((c) => c.rarity === 'R');
  const srPool = pool.filter((c) => c.rarity === 'SR');
  const lrPool = pool.filter((c) => c.rarity === 'LR');

  const pick = (arr) => (arr.length ? arr[Math.floor(Math.random() * arr.length)] : pool[0]);
  const out = [];
  for (let i = 0; i < 5; i++) {
    const r = Math.random();
    if (r < 0.01) out.push(pick(lrPool));
    else if (r < 0.05) out.push(pick(srPool));
    else if (r < 0.20) out.push(pick(rPool));
    else out.push(pick(nPool));
  }
  return out;
};

export const rollBonusPackOne = () => {
  const id = BONUS_CARD_IDS[Math.floor(Math.random() * BONUS_CARD_IDS.length)];
  return [CARDS[id] || CARDS.pk_satoshi_pikachu];
};

const SAVE_KEY = 'gcg_sim_save_v1';

export const loadSaveData = () => {
  try {
    const raw = localStorage.getItem(SAVE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      return {
        gp: typeof parsed.gp === 'number' ? parsed.gp : 1500,
        bonusTickets: typeof parsed.bonusTickets === 'number' ? parsed.bonusTickets : 0,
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
    bonusTickets: 0,
    inventory: Object.fromEntries(Object.keys(CARDS).map((k) => [k, 2])),
    customDecks: [],
    usedCodes: [],
    playerId: '',
    playerName: 'パイロット',
    friends: [],
  };
};

export const persistSaveData = (data) => {
  try { localStorage.setItem(SAVE_KEY, JSON.stringify(data)); } catch {}
};
