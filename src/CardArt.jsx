import React from 'react';

const PALETTE = {
  BLUE: { main: '#38bdf8', dark: '#0c4a6e', glow: '#7dd3fc' },
  GREEN: { main: '#34d399', dark: '#064e3b', glow: '#6ee7b7' },
  WHITE: { main: '#f8fafc', dark: '#334155', glow: '#e2e8f0' },
  RED: { main: '#fb7185', dark: '#881337', glow: '#fda4af' },
};

export default function CardArt({ id = '', art = 'gundam', color = 'BLUE' }) {
  const p = PALETTE[color] || PALETTE.BLUE;
  const uid = `bg-${id || art}-${color}`;

  const renderUnit = () => {
    switch (id) {
      case 'wing': // ウイングゼロカスタム（天使の羽根＋ゼロシステム）
        return (
          <g>
            <path d="M50 32 Q28 8 4 14 Q16 28 24 38 Q12 46 8 56 Q28 48 44 38 Z" fill="#f8fafc" opacity="0.95" />
            <path d="M50 32 Q72 8 96 14 Q84 28 76 38 Q88 46 92 56 Q72 48 56 38 Z" fill="#f8fafc" opacity="0.95" />
            <path d="M50 28 L34 16 L42 28 L50 34 L58 28 L66 16 Z" fill="#fbbf24" />
            <polygon points="50,24 58,36 50,48 42,36" fill="#2563eb" stroke="#f8fafc" strokeWidth="1.5" />
            <circle cx="50" cy="36" r="3.5" fill="#34d399" />
            <line x1="46" y1="29" x2="48" y2="29" stroke="#34d399" strokeWidth="2" />
            <line x1="52" y1="29" x2="54" y2="29" stroke="#34d399" strokeWidth="2" />
          </g>
        );

      case 'rx78': // RX-78-2 ガンダム（トリコロール＋ビームサーベル）
        return (
          <g>
            <line x1="74" y1="54" x2="90" y2="8" stroke="#f43f5e" strokeWidth="3.5" strokeLinecap="round" opacity="0.9" />
            <line x1="74" y1="54" x2="90" y2="8" stroke="#fff" strokeWidth="1.2" strokeLinecap="round" />
            <polygon points="32,56 38,32 62,32 68,56" fill="#2563eb" />
            <rect x="44" y="42" width="12" height="10" fill="#ef4444" />
            <polygon points="40,18 60,18 57,34 43,34" fill="#f8fafc" />
            <path d="M50 22 L28 10 L38 22 L50 26 L62 22 L72 10 Z" fill="#f8fafc" stroke="#cbd5e1" strokeWidth="1" />
            <polygon points="50,15 53,22 50,26 47,22" fill="#ef4444" />
            <rect x="43" y="25" width="5" height="2" fill="#fbbf24" />
            <rect x="52" y="25" width="5" height="2" fill="#fbbf24" />
          </g>
        );

      case 'nu': // νガンダム（フィン・ファンネル6基＋白黒装甲）
        return (
          <g>
            {[0, 1, 2, 3, 4, 5].map((i) => (
              <rect key={i} x={10 + i * 5} y={6 + i * 3} width="4" height="32" rx="1" fill="#f8fafc" stroke="#1e293b" strokeWidth="0.8" transform={`rotate(-12 ${12 + i * 5} 22)`} />
            ))}
            <polygon points="42,56 46,32 70,32 74,56" fill="#0f172a" stroke="#f8fafc" strokeWidth="1" />
            <polygon points="48,18 68,18 65,33 51,33" fill="#f8fafc" />
            <path d="M58 21 L38 9 L48 21 L58 25 L68 21 L78 9 Z" fill="#f8fafc" />
            <polygon points="58,15 61,21 58,25 55,21" fill="#ef4444" />
            <rect x="52" y="25" width="4.5" height="2" fill="#34d399" />
            <rect x="60" y="25" width="4.5" height="2" fill="#34d399" />
          </g>
        );

      case 'unicorn': // ユニコーンガンダム(NT-D)（白装甲＋赤サイコフレーム）
        return (
          <g>
            <polygon points="34,56 40,32 60,32 66,56" fill="#f8fafc" stroke="#f43f5e" strokeWidth="1.8" />
            <line x1="42" y1="36" x2="58" y2="36" stroke="#f43f5e" strokeWidth="2.5" />
            <line x1="46" y1="44" x2="54" y2="44" stroke="#f43f5e" strokeWidth="2.5" />
            <polygon points="41,18 59,18 56,33 44,33" fill="#f8fafc" stroke="#f43f5e" strokeWidth="1" />
            <path d="M50 22 L24 6 L38 22 L50 27 L62 22 L76 6 Z" fill="#fbbf24" />
            <rect x="44" y="25" width="4.5" height="2" fill="#34d399" />
            <rect x="51.5" y="25" width="4.5" height="2" fill="#34d399" />
          </g>
        );

      case 'banshee': // バンシィ・ノルン（黒装甲＋金サイコフレーム）
        return (
          <g>
            <polygon points="34,56 40,32 60,32 66,56" fill="#0f172a" stroke="#fbbf24" strokeWidth="1.8" />
            <line x1="42" y1="36" x2="58" y2="36" stroke="#f59e0b" strokeWidth="2.5" />
            <polygon points="41,18 59,18 56,33 44,33" fill="#0f172a" stroke="#fbbf24" strokeWidth="1.2" />
            <path d="M50 22 L22 5 L34 22 L50 27 L66 22 L78 5 Z" fill="#fbbf24" />
            <rect x="44" y="25" width="4.5" height="2" fill="#34d399" />
            <rect x="51.5" y="25" width="4.5" height="2" fill="#34d399" />
          </g>
        );

      case 'sfreedom': // ストライクフリーダム（金色フレーム＋ドラグーン翼）
      case 'freedom':
        return (
          <g>
            <path d="M50 34 L6 8 L16 26 L6 38 L24 44 L50 38 Z" fill="#1e3a8a" stroke={id === 'sfreedom' ? '#fbbf24' : '#38bdf8'} strokeWidth="1.5" />
            <path d="M50 34 L94 8 L84 26 L94 38 L76 44 L50 38 Z" fill="#1e3a8a" stroke={id === 'sfreedom' ? '#fbbf24' : '#38bdf8'} strokeWidth="1.5" />
            <polygon points="40,56 43,32 57,32 60,56" fill="#f8fafc" />
            <polygon points="43,18 57,18 55,32 45,32" fill="#f8fafc" />
            <path d="M50 21 L28 11 L40 22 L50 26 L60 22 L72 11 Z" fill={id === 'sfreedom' ? '#fbbf24' : '#f8fafc'} />
            <rect x="45" y="24" width="4" height="2" fill="#34d399" />
            <rect x="51" y="24" width="4" height="2" fill="#34d399" />
          </g>
        );

      case 'oo': // ダブルオーライザー（両肩GNドライブ＋粒子光）
      case 'exia':
        return (
          <g>
            <circle cx="24" cy="30" r="11" fill="#0ea5e9" opacity="0.28" />
            <circle cx="76" cy="30" r="11" fill="#0ea5e9" opacity="0.28" />
            <polygon points="18,30 28,22 32,38" fill="#f8fafc" stroke="#38bdf8" strokeWidth="1.5" />
            <polygon points="82,30 72,22 68,38" fill="#f8fafc" stroke="#38bdf8" strokeWidth="1.5" />
            <polygon points="38,56 42,32 58,32 62,56" fill="#2563eb" />
            <circle cx="50" cy="40" r="4" fill="#34d399" stroke="#f8fafc" strokeWidth="1" />
            <polygon points="42,17 58,17 55,31 45,31" fill="#f8fafc" />
            <path d="M50 20 L30 9 L42 21 L50 25 L58 21 L70 9 Z" fill="#fbbf24" />
            <rect x="45" y="24" width="4" height="2" fill="#34d399" />
            <rect x="51" y="24" width="4" height="2" fill="#34d399" />
          </g>
        );

      case 'barbatos': // バルバトスルプスレクス（巨大な角＋赤い眼光）
        return (
          <g>
            <line x1="16" y1="26" x2="44" y2="26" stroke="#ef4444" strokeWidth="2.5" opacity="0.85" />
            <line x1="56" y1="26" x2="84" y2="26" stroke="#ef4444" strokeWidth="2.5" opacity="0.85" />
            <polygon points="34,56 40,34 60,34 66,56" fill="#f8fafc" stroke="#334155" strokeWidth="1.5" />
            <polygon points="46,38 54,38 50,48" fill="#ef4444" />
            <polygon points="41,18 59,18 56,33 44,33" fill="#f8fafc" />
            <path d="M50 22 L16 4 L34 21 L50 27 L66 21 L84 4 Z" fill="#fbbf24" />
            <polygon points="44,25 49,26 45,28" fill="#ef4444" />
            <polygon points="56,25 51,26 55,28" fill="#ef4444" />
          </g>
        );

      case 'sazabi': // サザビー／シナンジュ／シャアザク（真紅の装甲＋モノアイ）
      case 'sinanju':
      case 'char_zaku':
        return (
          <g>
            <polygon points="24,56 34,30 66,30 76,56" fill="#be123c" stroke={id === 'sinanju' ? '#fbbf24' : '#fda4af'} strokeWidth="1.5" />
            <path d="M36 28 Q50 10 64 28 L60 36 L40 36 Z" fill="#e11d48" />
            <path d="M50 18 L54 4 L47 18 Z" fill="#fbbf24" />
            <rect x="38" y="24" width="24" height="6" rx="3" fill="#020617" />
            <circle cx="50" cy="27" r="3.2" fill={id === 'char_zaku' ? '#f472b6' : '#34d399'} />
          </g>
        );

      case 'turnx': // ターンX＆∀ガンダム（月光蝶オーラ）
      case 'turna':
        return (
          <g>
            <path d="M50 32 Q20 4 4 22 Q18 44 50 38 Q82 44 96 22 Q80 4 50 32 Z" fill="url(#rainbowWing)" opacity="0.55" />
            <defs>
              <linearGradient id="rainbowWing" x1="0" y1="0" x2="1" y2="1">
                <stop offset="0%" stopColor="#34d399" />
                <stop offset="50%" stopColor="#38bdf8" />
                <stop offset="100%" stopColor="#f472b6" />
              </linearGradient>
            </defs>
            <polygon points="38,56 42,30 58,30 62,56" fill={id === 'turnx' ? '#6ee7b7' : '#f8fafc'} />
            {id === 'turnx' ? (
              <path d="M44 36 L56 48 M56 36 L44 48" stroke="#f43f5e" strokeWidth="2.5" />
            ) : (
              <path d="M32 28 Q50 22 68 28" fill="none" stroke="#f8fafc" strokeWidth="3.5" strokeLinecap="round" />
            )}
            <circle cx="50" cy="22" r="7" fill={id === 'turnx' ? '#34d399' : '#e2e8f0'} />
          </g>
        );

      case 'epyon': // ガンダムエピオン（深紅の翼＋ヒートロッド）
      case 'destiny':
        return (
          <g>
            <path d="M50 34 L6 10 L20 44 L50 38 L80 44 L94 10 Z" fill={id === 'epyon' ? '#9f1239' : '#e11d48'} opacity="0.85" />
            <polygon points="38,56 42,30 58,30 62,56" fill={id === 'epyon' ? '#881337' : '#f8fafc'} />
            <path d="M50 21 L28 9 L42 22 L50 26 L58 22 L72 9 Z" fill="#fbbf24" />
            <rect x="45" y="25" width="4" height="2" fill="#34d399" />
            <rect x="51" y="25" width="4" height="2" fill="#34d399" />
          </g>
        );

      case 'bigzam': // ビグ・ザム（巨大ドーム＋全方位メガ粒子砲）
        return (
          <g>
            <line x1="50" y1="30" x2="6" y2="12" stroke="#fef08a" strokeWidth="2.5" />
            <line x1="50" y1="30" x2="94" y2="12" stroke="#fef08a" strokeWidth="2.5" />
            <line x1="50" y1="30" x2="10" y2="50" stroke="#fef08a" strokeWidth="2.5" />
            <line x1="50" y1="30" x2="90" y2="50" stroke="#fef08a" strokeWidth="2.5" />
            <ellipse cx="50" cy="30" rx="26" ry="18" fill="#15803d" stroke="#86efac" strokeWidth="2" />
            <circle cx="50" cy="34" r="5" fill="#facc15" />
          </g>
        );

      default: // その他（パイロット・コマンド・ベース・量産機）
        if (art === 'pilot') {
          return (
            <g>
              <circle cx="50" cy="24" r="13" fill="#0f172a" stroke={p.main} strokeWidth="2.5" />
              <path d="M39 22 Q50 18 61 22 L59 29 Q50 32 41 29 Z" fill={p.glow} opacity="0.85" />
              <path d="M26 56 Q50 38 74 56 Z" fill={p.dark} stroke={p.main} strokeWidth="1.5" />
            </g>
          );
        }
        if (art === 'cmd') {
          return (
            <g>
              <polygon points="16,48 50,8 84,48" fill="none" stroke={p.main} strokeWidth="2.5" />
              <polygon points="30,44 50,18 70,44" fill={p.main} opacity="0.3" />
              <circle cx="50" cy="34" r="6" fill={p.glow} />
            </g>
          );
        }
        if (art === 'monoeye') {
          return (
            <g>
              <polygon points="30,56 36,32 64,32 70,56" fill={p.dark} stroke={p.main} strokeWidth="1.5" />
              <path d="M36 28 Q50 12 64 28 L61 35 L39 35 Z" fill={p.main} opacity="0.85" />
              <rect x="38" y="24" width="24" height="6" rx="3" fill="#020617" />
              <circle cx="50" cy="27" r="3" fill="#f43f5e" />
            </g>
          );
        }
        if (art === 'base') {
          return (
            <g>
              <polygon points="14,42 34,24 66,24 86,42 74,48 26,48" fill="#e2e8f0" stroke={p.main} strokeWidth="2" />
              <rect x="42" y="14" width="16" height="10" fill={p.main} />
            </g>
          );
        }
        return (
          <g>
            <polygon points="34,56 40,32 60,32 66,56" fill={p.dark} stroke={p.main} strokeWidth="1.5" />
            <polygon points="41,18 59,18 56,32 44,32" fill="#f8fafc" />
            <path d="M50 22 L28 11 L40 22 L50 26 L60 22 L72 11 Z" fill="#fbbf24" />
            <rect x="44" y="25" width="12" height="3" rx="1" fill={p.glow} />
          </g>
        );
    }
  };

  return (
    <svg viewBox="0 0 100 60" className="w-full h-full rounded bg-slate-950 overflow-hidden">
      <defs>
        <radialGradient id={uid} cx="50%" cy="40%" r="70%">
          <stop offset="0%" stopColor={p.main} stopOpacity="0.45" />
          <stop offset="100%" stopColor="#020617" stopOpacity="1" />
        </radialGradient>
      </defs>
      <rect width="100" height="60" fill={`url(#${uid})`} />
      <line x1="0" y1="50" x2="100" y2="50" stroke={p.main} strokeWidth="0.5" opacity="0.25" />
      <line x1="50" y1="0" x2="50" y2="60" stroke={p.main} strokeWidth="0.5" opacity="0.15" />
      {renderUnit()}
    </svg>
  );
}
