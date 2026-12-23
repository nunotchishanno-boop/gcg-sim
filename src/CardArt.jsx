import React, { useState } from 'react';

const PALETTE = {
  BLUE: { main: '#38bdf8', dark: '#0c4a6e', glow: '#7dd3fc', accent: '#f59e0b' },
  GREEN: { main: '#34d399', dark: '#064e3b', glow: '#6ee7b7', accent: '#38bdf8' },
  WHITE: { main: '#f8fafc', dark: '#1e293b', glow: '#e2e8f0', accent: '#fbbf24' },
  RED: { main: '#fb7185', dark: '#881337', glow: '#fda4af', accent: '#f43f5e' },
};

export default function CardArt({ id = '', art = 'gundam', color = 'BLUE' }) {
  const [imgErr, setImgErr] = useState(false);
  const p = PALETTE[color] || PALETTE.BLUE;
  const uid = `bg-${id || art}-${color}`;

  // 画像ファイルが public/cards/カードID.png に存在すれば優先表示
  if (!imgErr && id) {
    return (
      <div className="w-full h-full rounded bg-slate-950 overflow-hidden relative">
        <img
          src={`/cards/${id}.png`}
          alt={id}
          onError={() => setImgErr(true)}
          className="w-full h-full object-cover"
        />
      </div>
    );
  }

  // イラストSVGレンダラー
  const renderIllustration = () => {
    switch (id) {
      case 'wing': // ウイングゼロカスタム（4枚の翼、ゼロシステム、ツインバスターライフル）
        return (
          <g>
            {/* 巨大な天使の主翼・副翼 */}
            <path d="M50 32 Q22 0 2 12 Q14 26 22 36 Q10 44 4 56 Q24 46 42 36 Z" fill="#f8fafc" stroke="#94a3b8" strokeWidth="0.8" opacity="0.95" />
            <path d="M50 32 Q78 0 98 12 Q86 26 78 36 Q90 44 96 56 Q76 46 58 36 Z" fill="#f8fafc" stroke="#94a3b8" strokeWidth="0.8" opacity="0.95" />
            <path d="M30 38 Q16 20 8 36 L18 42 Z" fill="#e2e8f0" opacity="0.7" />
            <path d="M70 38 Q84 20 92 36 L82 42 Z" fill="#e2e8f0" opacity="0.7" />
            {/* バスターライフル構え */}
            <line x1="50" y1="36" x2="16" y2="52" stroke="#475569" strokeWidth="3" />
            <line x1="50" y1="36" x2="84" y2="52" stroke="#475569" strokeWidth="3" />
            <line x1="16" y1="52" x2="4" y2="58" stroke="#38bdf8" strokeWidth="2" />
            <line x1="84" y1="52" x2="96" y2="58" stroke="#38bdf8" strokeWidth="2" />
            {/* 頭部・胸部 */}
            <polygon points="42,16 58,16 55,32 45,32" fill="#2563eb" />
            <path d="M50 20 L32 8 L42 20 L50 24 L58 20 L68 8 Z" fill="#fbbf24" stroke="#f8fafc" strokeWidth="0.8" />
            <circle cx="50" cy="24" r="3" fill="#34d399" />
            <rect x="42" y="32" width="16" height="12" rx="1" fill="#ef4444" />
            <circle cx="50" cy="38" r="2.5" fill="#34d399" />
          </g>
        );

      case 'rx78': // RX-78-2 ガンダム（Vフィン、ビームサーベル、シールド、トリコロール）
        return (
          <g>
            {/* ビームサーベル斬撃エフェクト */}
            <path d="M72 48 Q88 12 92 2" stroke="#f43f5e" strokeWidth="4" strokeLinecap="round" opacity="0.85" />
            <path d="M72 48 Q88 12 92 2" stroke="#ffffff" strokeWidth="1.2" strokeLinecap="round" />
            {/* シールド */}
            <polygon points="12,24 24,18 32,26 26,46 16,42" fill="#ef4444" stroke="#f8fafc" strokeWidth="1.5" />
            <polygon points="18,24 24,20 28,24 24,30" fill="#fbbf24" />
            {/* 本体 */}
            <polygon points="36,54 42,32 58,32 64,54" fill="#2563eb" />
            <rect x="45" y="42" width="10" height="8" fill="#ef4444" />
            <rect x="42" y="34" width="6" height="4" fill="#fbbf24" />
            <rect x="52" y="34" width="6" height="4" fill="#fbbf24" />
            <polygon points="41,18 59,18 56,32 44,32" fill="#f8fafc" />
            <path d="M50 21 L26 8 L38 21 L50 25 L62 21 L74 8 Z" fill="#fbbf24" stroke="#f8fafc" strokeWidth="0.8" />
            <polygon points="50,15 53,21 50,25 47,21" fill="#ef4444" />
            <rect x="44" y="24" width="4.5" height="2" fill="#34d399" />
            <rect x="51.5" y="24" width="4.5" height="2" fill="#34d399" />
          </g>
        );

      case 'nu': // νガンダム（フィンファンネル6基、アムロ機）
        return (
          <g>
            {/* フィンファンネル（左背面に展開） */}
            {[0, 1, 2, 3, 4, 5].map((i) => (
              <g key={i} transform={`rotate(-12 ${14 + i * 5} 18)`}>
                <rect x={12 + i * 5} y={4 + i * 2} width="4" height="28" rx="1" fill="#f8fafc" stroke="#0f172a" strokeWidth="0.8" />
                <rect x={13 + i * 5} y={12 + i * 2} width="2" height="12" fill="#2563eb" />
              </g>
            ))}
            {/* 本体・白黒装甲 */}
            <polygon points="36,56 42,30 58,30 64,56" fill="#0f172a" stroke="#f8fafc" strokeWidth="1" />
            <polygon points="41,18 59,18 56,31 44,31" fill="#f8fafc" />
            <path d="M50 21 L28 9 L38 21 L50 25 L62 21 L72 9 Z" fill="#f8fafc" stroke="#cbd5e1" strokeWidth="0.8" />
            <polygon points="50,15 53,21 50,25 47,21" fill="#ef4444" />
            <rect x="44" y="23" width="4.5" height="2" fill="#34d399" />
            <rect x="51.5" y="23" width="4.5" height="2" fill="#34d399" />
            <circle cx="28" cy="18" r="1.5" fill="#34d399" opacity="0.8" />
          </g>
        );

      case 'unicorn': // ユニコーンガンダム NT-D（赤いサイコフレーム発光）
        return (
          <g>
            {/* サイコフレーム発光エフェクト */}
            <circle cx="50" cy="36" r="22" fill="none" stroke="#f43f5e" strokeWidth="1.5" opacity="0.3" strokeDasharray="3,3" />
            {/* 本体・白赤 */}
            <polygon points="34,56 40,32 60,32 66,56" fill="#f8fafc" stroke="#f43f5e" strokeWidth="1.5" />
            <line x1="42" y1="36" x2="58" y2="36" stroke="#f43f5e" strokeWidth="2.5" />
            <line x1="45" y1="44" x2="55" y2="44" stroke="#f43f5e" strokeWidth="2.5" />
            <line x1="48" y1="50" x2="52" y2="50" stroke="#f43f5e" strokeWidth="2" />
            <polygon points="41,17 59,17 56,32 44,32" fill="#f8fafc" stroke="#f43f5e" strokeWidth="1" />
            {/* デストロイV字アンテナ */}
            <path d="M50 21 L22 5 L36 21 L50 26 L64 21 L78 5 Z" fill="#fbbf24" stroke="#f43f5e" strokeWidth="0.6" />
            <rect x="44" y="23" width="4.5" height="2" fill="#34d399" />
            <rect x="51.5" y="23" width="4.5" height="2" fill="#34d399" />
          </g>
        );

      case 'banshee': // バンシィ・ノルン（黒装甲、金サイコフレーム、アームドアーマー）
        return (
          <g>
            {/* 背部アームド・アーマーXC */}
            <polygon points="20,12 36,4 50,18 64,4 80,12 50,30" fill="#b45309" stroke="#fbbf24" strokeWidth="1" />
            {/* 本体・黒金 */}
            <polygon points="34,56 40,32 60,32 66,56" fill="#0f172a" stroke="#fbbf24" strokeWidth="1.5" />
            <line x1="42" y1="36" x2="58" y2="36" stroke="#fbbf24" strokeWidth="2.5" />
            <polygon points="41,17 59,17 56,32 44,32" fill="#0f172a" stroke="#fbbf24" strokeWidth="1" />
            <path d="M50 21 L18 4 L34 21 L50 26 L66 21 L82 4 Z" fill="#fbbf24" stroke="#d97706" strokeWidth="0.8" />
            <rect x="44" y="23" width="4.5" height="2" fill="#34d399" />
            <rect x="51.5" y="23" width="4.5" height="2" fill="#34d399" />
          </g>
        );

      case 'sfreedom': // ストライクフリーダム（金関節、スーパードラグーン、青白ウイング）
      case 'freedom':
        return (
          <g>
            {/* ドラグーン展開・光の翼 */}
            <path d="M50 34 L4 4 L14 26 L2 38 L22 44 L50 36 Z" fill="#1d4ed8" stroke={id === 'sfreedom' ? '#fbbf24' : '#38bdf8'} strokeWidth="1.2" />
            <path d="M50 34 L96 4 L86 26 L98 38 L78 44 L50 36 Z" fill="#1d4ed8" stroke={id === 'sfreedom' ? '#fbbf24' : '#38bdf8'} strokeWidth="1.2" />
            <line x1="12" y1="12" x2="4" y2="18" stroke="#38bdf8" strokeWidth="1.5" opacity="0.8" />
            <line x1="88" y1="12" x2="96" y2="18" stroke="#38bdf8" strokeWidth="1.5" opacity="0.8" />
            {/* 本体 */}
            <polygon points="38,56 42,32 58,32 62,56" fill="#1e40af" stroke={id === 'sfreedom' ? '#fbbf24' : '#e2e8f0'} strokeWidth="1.2" />
            <polygon points="43,18 57,18 55,32 45,32" fill="#f8fafc" />
            <path d="M50 21 L26 10 L38 21 L50 25 L62 21 L74 10 Z" fill={id === 'sfreedom' ? '#fbbf24' : '#f8fafc'} stroke="#cbd5e1" strokeWidth="0.8" />
            <rect x="45" y="24" width="4" height="2" fill="#34d399" />
            <rect x="51" y="24" width="4" height="2" fill="#34d399" />
          </g>
        );

      case 'oo': // ダブルオーライザー（両肩GNドライブ、GNソードIII）
      case 'exia':
        return (
          <g>
            {/* GNドライヴ＆粒子エフェクト */}
            <circle cx="20" cy="26" r="12" fill="none" stroke="#34d399" strokeWidth="1.5" opacity="0.6" strokeDasharray="3,3" />
            <circle cx="80" cy="26" r="12" fill="none" stroke="#34d399" strokeWidth="1.5" opacity="0.6" strokeDasharray="3,3" />
            <polygon points="14,24 26,16 28,34" fill="#f8fafc" stroke="#34d399" strokeWidth="1.5" />
            <polygon points="86,24 74,16 72,34" fill="#f8fafc" stroke="#34d399" strokeWidth="1.5" />
            {/* 本体・GNソード */}
            <polygon points="38,56 42,32 58,32 62,56" fill="#1d4ed8" />
            <circle cx="50" cy="40" r="4" fill="#34d399" stroke="#f8fafc" strokeWidth="1" />
            <polygon points="42,18 58,18 55,32 45,32" fill="#f8fafc" />
            <path d="M50 21 L28 9 L40 21 L50 25 L60 21 L72 9 Z" fill="#fbbf24" stroke="#f8fafc" strokeWidth="0.8" />
            <rect x="45" y="24" width="4" height="2" fill="#34d399" />
            <rect x="51" y="24" width="4" height="2" fill="#34d399" />
          </g>
        );

      case 'barbatos': // バルバトスルプスレクス（野獣シルエット、巨大アンテナ、赤い眼光）
        return (
          <g>
            {/* 赤い眼光エフェクト */}
            <path d="M16 24 Q36 24 44 26" stroke="#ef4444" strokeWidth="3" strokeLinecap="round" opacity="0.9" />
            <path d="M84 24 Q64 24 56 26" stroke="#ef4444" strokeWidth="3" strokeLinecap="round" opacity="0.9" />
            {/* 超大型メイス／前腕 */}
            <polygon points="12,56 20,44 24,56" fill="#1e293b" stroke="#64748b" strokeWidth="1" />
            <polygon points="88,56 80,44 76,56" fill="#1e293b" stroke="#64748b" strokeWidth="1" />
            {/* 本体 */}
            <polygon points="34,56 40,34 60,34 66,56" fill="#f8fafc" stroke="#334155" strokeWidth="1.5" />
            <polygon points="46,38 54,38 50,48" fill="#ef4444" />
            <polygon points="41,18 59,18 56,33 44,33" fill="#f8fafc" />
            <path d="M50 22 L14 4 L34 21 L50 27 L66 21 L86 4 Z" fill="#fbbf24" stroke="#d97706" strokeWidth="0.8" />
            <polygon points="44,25 49,26 45,28" fill="#ef4444" />
            <polygon points="56,25 51,26 55,28" fill="#ef4444" />
          </g>
        );

      case 'sazabi': // サザビー（巨大機体、ファンネルコンテナ、メガ粒子砲）
      case 'sinanju': // シナンジュ
      case 'char_zaku': // シャア専用ザクII
        return (
          <g>
            {/* 肩ファンネルコンテナ / スパイク */}
            <polygon points="14,24 28,14 34,32" fill="#9f1239" stroke="#fb7185" strokeWidth="1.2" />
            <polygon points="86,24 72,14 66,32" fill="#9f1239" stroke="#fb7185" strokeWidth="1.2" />
            {/* 巨大な胸部・頭部 */}
            <polygon points="24,56 32,32 68,32 76,56" fill="#be123c" stroke="#fb7185" strokeWidth="1.5" />
            <path d="M34 28 Q50 8 66 28 L60 36 L40 36 Z" fill="#e11d48" />
            <path d="M50 18 L54 2 L46 18 Z" fill="#fbbf24" />
            {/* モノアイ発光 */}
            <rect x="36" y="24" width="28" height="6" rx="3" fill="#020617" />
            <circle cx="50" cy="27" r="3.2" fill={id === 'char_zaku' ? '#f472b6' : '#34d399'} />
            <circle cx="50" cy="27" r="1.5" fill="#ffffff" />
          </g>
        );

      case 'turnx': // ターンX（右腕シャイニング・フィン、X型胸部、月光蝶）
      case 'turna': // ∀ガンダム
        return (
          <g>
            {/* 月光蝶オーラ */}
            <path d="M50 32 Q20 2 2 20 Q16 44 50 38 Q84 44 98 20 Q80 2 50 32 Z" fill="url(#butterflyWing)" opacity="0.6" />
            <defs>
              <linearGradient id="butterflyWing" x1="0" y1="0" x2="1" y2="1">
                <stop offset="0%" stopColor="#34d399" />
                <stop offset="50%" stopColor="#38bdf8" />
                <stop offset="100%" stopColor="#f472b6" />
              </linearGradient>
            </defs>
            {/* 本体 */}
            <polygon points="36,56 42,30 58,30 64,56" fill={id === 'turnx' ? '#6ee7b7' : '#f8fafc'} stroke="#1e293b" strokeWidth="1" />
            {id === 'turnx' ? (
              <path d="M42 34 L58 48 M58 34 L42 48" stroke="#ef4444" strokeWidth="3" />
            ) : (
              <path d="M30 26 Q50 20 70 26" fill="none" stroke="#f8fafc" strokeWidth="4" strokeLinecap="round" />
            )}
            <circle cx="50" cy="22" r="7" fill={id === 'turnx' ? '#34d399' : '#cbd5e1'} />
          </g>
        );

      case 'bigzam': // ビグ・ザム（巨大MA、全方位メガ粒子砲）
        return (
          <g>
            {/* 拡散ビーム */}
            {[10, 26, 42, 58, 74, 90].map((x) => (
              <line key={x} x1="50" y1="32" x2={x} y2="54" stroke="#fef08a" strokeWidth="2" opacity="0.7" />
            ))}
            <ellipse cx="50" cy="32" rx="28" ry="18" fill="#14532d" stroke="#86efac" strokeWidth="2" />
            <rect x="42" y="30" width="16" height="5" rx="1.5" fill="#facc15" />
            <circle cx="50" cy="22" r="4" fill="#34d399" />
          </g>
        );

      case 'epyon': // ガンダムエピオン（深紅の翼、ヒートロッド）
      case 'destiny': // デスティニー（光の翼）
        return (
          <g>
            <path d="M50 34 L4 8 L18 44 L50 38 L82 44 L96 8 Z" fill={id === 'epyon' ? '#881337' : '#e11d48'} opacity="0.85" />
            <polygon points="36,56 42,30 58,30 64,56" fill={id === 'epyon' ? '#581c87' : '#f8fafc'} stroke="#e2e8f0" strokeWidth="1" />
            <path d="M50 21 L26 9 L40 22 L50 26 L60 22 L74 9 Z" fill="#fbbf24" stroke="#d97706" strokeWidth="0.8" />
            <rect x="45" y="24" width="4" height="2" fill="#34d399" />
            <rect x="51" y="24" width="4" height="2" fill="#34d399" />
          </g>
        );

      case 'kshatriya': // クシャトリヤ（4枚の巨大バインダー、ファンネル）
        return (
          <g>
            <path d="M50 28 L14 6 L22 34 L42 32 Z" fill="#14532d" stroke="#86efac" strokeWidth="1" />
            <path d="M50 28 L86 6 L78 34 L58 32 Z" fill="#14532d" stroke="#86efac" strokeWidth="1" />
            <path d="M50 28 L24 44 L38 52 L46 42 Z" fill="#14532d" stroke="#86efac" strokeWidth="1" />
            <path d="M50 28 L76 44 L62 52 L54 42 Z" fill="#14532d" stroke="#86efac" strokeWidth="1" />
            <circle cx="50" cy="24" r="5" fill="#f43f5e" />
          </g>
        );

      case 'kowloon': // クーロンガンダム（東方不敗、拳法ポーズ、金発光）
        return (
          <g>
            <circle cx="50" cy="34" r="14" fill="#fbbf24" opacity="0.35" />
            <polygon points="32,56 36,30 64,30 68,56" fill="#7f1d1d" stroke="#fbbf24" strokeWidth="1.2" />
            <line x1="32" y1="36" x2="16" y2="30" stroke="#fbbf24" strokeWidth="3" />
            <line x1="68" y1="36" x2="84" y2="30" stroke="#fbbf24" strokeWidth="3" />
            <circle cx="16" cy="30" r="3.5" fill="#fef08a" />
            <circle cx="84" cy="30" r="3.5" fill="#fef08a" />
            <path d="M50 21 L32 10 L42 22 L50 26 L58 22 L68 10 Z" fill="#fbbf24" />
          </g>
        );

      default: // パイロット・コマンド・量産機・ベース等
        if (art === 'pilot') {
          return (
            <g>
              <circle cx="50" cy="22" r="14" fill="#0f172a" stroke={p.main} strokeWidth="2.5" />
              <path d="M38 21 Q50 16 62 21 L60 28 Q50 31 40 28 Z" fill={p.glow} opacity="0.9" />
              <circle cx="50" cy="22" r="1.5" fill="#34d399" />
              <path d="M24 56 Q50 36 76 56 Z" fill={p.dark} stroke={p.main} strokeWidth="1.5" />
            </g>
          );
        }
        if (art === 'cmd') {
          return (
            <g>
              <polygon points="16,48 50,8 84,48" fill="none" stroke={p.main} strokeWidth="2.5" />
              <polygon points="28,42 50,16 72,42" fill={p.main} opacity="0.3" />
              <circle cx="50" cy="32" r="6" fill={p.glow} />
            </g>
          );
        }
        if (art === 'monoeye') {
          return (
            <g>
              <polygon points="30,56 36,30 64,30 70,56" fill={p.dark} stroke={p.main} strokeWidth="1.5" />
              <path d="M36 26 Q50 10 64 26 L61 34 L39 34 Z" fill={p.main} opacity="0.85" />
              <rect x="38" y="22" width="24" height="6" rx="3" fill="#020617" />
              <circle cx="50" cy="25" r="3" fill="#f43f5e" />
            </g>
          );
        }
        if (art === 'base') {
          return (
            <g>
              <polygon points="12,44 32,22 68,22 88,44 76,50 24,50" fill="#e2e8f0" stroke={p.main} strokeWidth="2" />
              <rect x="42" y="12" width="16" height="10" fill={p.main} />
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
    <div className="w-full h-full rounded bg-slate-950 overflow-hidden relative">
      <svg viewBox="0 0 100 60" className="w-full h-full">
        <defs>
          <radialGradient id={uid} cx="50%" cy="40%" r="70%">
            <stop offset="0%" stopColor={p.main} stopOpacity="0.45" />
            <stop offset="100%" stopColor="#020617" stopOpacity="1" />
          </radialGradient>
        </defs>
        <rect width="100" height="60" fill={`url(#${uid})`} />
        <line x1="0" y1="50" x2="100" y2="50" stroke={p.main} strokeWidth="0.5" opacity="0.25" />
        <line x1="50" y1="0" x2="50" y2="60" stroke={p.main} strokeWidth="0.5" opacity="0.15" />
        {renderIllustration()}
      </svg>
    </div>
  );
}
