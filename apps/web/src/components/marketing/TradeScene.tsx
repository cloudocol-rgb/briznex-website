import type { ReactNode } from 'react';

/*
 * Original line drawings of trading environments, in one consistent language: front elevations
 * on a ground line with dimension ticks, 1.25 px ink hairlines, and one item drawn in Precision
 * Indigo with a leader to its product code. They depict environments, not Briznex customers.
 */

export type SceneKind = 'wholesale' | 'distribution' | 'trading' | 'growing';

const INK = 'var(--color-neutral-700)';
const SOFT = 'var(--color-neutral-300)';
const BRAND = 'var(--color-indigo-600)';

function Box({ x, y, w, h, hl }: { x: number; y: number; w: number; h: number; hl?: boolean }) {
  return (
    <g>
      <rect
        x={x}
        y={y}
        width={w}
        height={h}
        fill={hl ? 'var(--color-indigo-50)' : '#fff'}
        stroke={hl ? BRAND : INK}
        strokeWidth={hl ? 1.5 : 1.25}
      />
      <line
        x1={x + w / 2}
        y1={y}
        x2={x + w / 2}
        y2={y + Math.min(h, 12)}
        stroke={hl ? BRAND : SOFT}
        strokeWidth="1.25"
      />
    </g>
  );
}

/** Cartons standing on a beam whose top edge is at `base`. */
function Row({ x, base, sizes, hl }: { x: number; base: number; sizes: number[][]; hl?: number }) {
  const offsets = sizes.map((_, i) => sizes.slice(0, i).reduce((sum, [w = 30]) => sum + w + 6, x));
  return (
    <>
      {sizes.map(([w = 30, h = 30], i) => (
        <Box key={i} x={offsets[i] ?? x} y={base - h} w={w} h={h} hl={i === hl} />
      ))}
    </>
  );
}

function Tag({ from, at, code }: { from: [number, number]; at: [number, number]; code: string }) {
  const [x, y] = at;
  return (
    <g>
      <path
        d={`M${from[0]} ${from[1]} L${from[0]} ${y + 11} L${x} ${y + 11}`}
        fill="none"
        stroke={BRAND}
        strokeWidth="1"
      />
      <circle cx={from[0]} cy={from[1]} r="2.5" fill={BRAND} />
      <rect x={x} y={y} width="86" height="22" rx="3" fill="#fff" stroke={BRAND} />
      <text
        x={x + 43}
        y={y + 15}
        textAnchor="middle"
        fontSize="10.5"
        fontFamily="ui-monospace, SFMono-Regular, Menlo, Consolas, monospace"
        fill="var(--color-indigo-700)"
      >
        {code}
      </text>
    </g>
  );
}

function Ground() {
  return (
    <g stroke={SOFT} strokeWidth="1">
      <line x1="16" y1="204" x2="344" y2="204" stroke={INK} strokeWidth="1.25" />
      <line x1="24" y1="220" x2="336" y2="220" />
      <line x1="24" y1="215" x2="24" y2="225" />
      <line x1="180" y1="216" x2="180" y2="224" />
      <line x1="336" y1="215" x2="336" y2="225" />
    </g>
  );
}

const scenes: Record<SceneKind, () => ReactNode> = {
  wholesale: () => (
    <>
      <g fill={INK}>
        <rect x="30" y="40" width="4" height="164" />
        <rect x="326" y="40" width="4" height="164" />
      </g>
      <g stroke={INK} strokeWidth="2">
        <line x1="30" y1="92" x2="330" y2="92" />
        <line x1="30" y1="148" x2="330" y2="148" />
      </g>
      <Row
        x={42}
        base={91}
        sizes={[
          [44, 34],
          [30, 26],
          [52, 38],
          [36, 30],
          [40, 34],
        ]}
      />
      <Row
        x={42}
        base={147}
        sizes={[
          [36, 30],
          [48, 40],
          [44, 36],
          [32, 26],
          [56, 40],
        ]}
        hl={2}
      />
      <Row
        x={42}
        base={203}
        sizes={[
          [52, 40],
          [34, 30],
          [40, 36],
          [48, 40],
          [38, 30],
        ]}
      />
      <Tag from={[160, 111]} at={[214, 18]} code="GRN-RIC-025" />
    </>
  ),
  distribution: () => (
    <>
      <rect x="24" y="44" width="150" height="160" fill="#fff" stroke={INK} strokeWidth="1.25" />
      <rect x="40" y="70" width="118" height="134" fill="none" stroke={INK} strokeWidth="1.25" />
      <g stroke={SOFT}>
        {[82, 94, 106, 118].map((y) => (
          <line key={y} x1="40" y1={y} x2="158" y2={y} />
        ))}
      </g>
      <rect x="24" y="44" width="150" height="14" fill="none" stroke={INK} strokeWidth="1.25" />
      <g stroke={INK} strokeWidth="1.25" fill="#fff">
        <rect x="56" y="196" width="88" height="8" />
      </g>
      <Row
        x={58}
        base={196}
        sizes={[
          [26, 24],
          [26, 24],
          [26, 24],
        ]}
      />
      <Row
        x={58}
        base={172}
        sizes={[
          [26, 24],
          [26, 24],
          [26, 24],
        ]}
        hl={1}
      />
      <Row x={74} base={148} sizes={[[26, 24]]} />
      <path
        d="M196 120h92l32 30v54H196z"
        fill="#fff"
        stroke={INK}
        strokeWidth="1.25"
        strokeLinejoin="round"
      />
      <path d="M288 120v30h32" fill="none" stroke={INK} strokeWidth="1.25" />
      <line x1="206" y1="140" x2="272" y2="140" stroke={SOFT} strokeWidth="1.25" />
      <g fill="#fff" stroke={INK} strokeWidth="1.25">
        <circle cx="222" cy="204" r="11" />
        <circle cx="298" cy="204" r="11" />
      </g>
      <Tag from={[103, 148]} at={[196, 20]} code="OIL-SUN-001" />
    </>
  ),
  trading: () => (
    <>
      <path d="M36 48h288l-14 22H50z" fill="#fff" stroke={INK} strokeWidth="1.25" />
      <g stroke={SOFT}>
        {[84, 132, 180, 228, 276].map((x) => (
          <line key={x} x1={x} y1="48" x2={x - 4} y2="70" />
        ))}
      </g>
      <rect x="50" y="70" width="260" height="134" fill="none" stroke={INK} strokeWidth="1.25" />
      <g stroke={INK} strokeWidth="1.5">
        <line x1="62" y1="104" x2="298" y2="104" />
        <line x1="62" y1="136" x2="298" y2="136" />
      </g>
      <Row
        x={66}
        base={103}
        sizes={[
          [16, 22],
          [16, 16],
          [16, 22],
          [16, 16],
          [16, 22],
          [16, 16],
          [16, 22],
          [16, 16],
          [16, 22],
          [16, 16],
        ]}
        hl={6}
      />
      <Row
        x={66}
        base={135}
        sizes={[
          [22, 20],
          [22, 24],
          [22, 20],
          [22, 24],
          [22, 20],
          [22, 24],
          [22, 20],
          [22, 24],
        ]}
      />
      <rect x="86" y="156" width="188" height="48" fill="#fff" stroke={INK} strokeWidth="1.25" />
      <line x1="86" y1="168" x2="274" y2="168" stroke={SOFT} strokeWidth="1.25" />
      <Tag from={[206, 81]} at={[238, 14]} code="SPC-TUR-200" />
    </>
  ),
  growing: () => (
    <>
      <g fill={INK}>
        <rect x="30" y="56" width="4" height="148" />
        <rect x="174" y="56" width="4" height="148" />
      </g>
      <g stroke={INK} strokeWidth="2">
        <line x1="30" y1="104" x2="178" y2="104" />
        <line x1="30" y1="154" x2="178" y2="154" />
      </g>
      <Row
        x={40}
        base={103}
        sizes={[
          [40, 32],
          [30, 26],
          [46, 36],
        ]}
        hl={1}
      />
      <Row
        x={40}
        base={153}
        sizes={[
          [34, 28],
          [48, 38],
          [40, 32],
        ]}
      />
      <Row
        x={40}
        base={203}
        sizes={[
          [46, 38],
          [36, 30],
          [42, 36],
        ]}
      />
      {/* The next bay, drawn dashed: room to grow. */}
      <g fill="none" stroke={SOFT} strokeWidth="1.25" strokeDasharray="4 4">
        <rect x="186" y="56" width="4" height="148" />
        <rect x="326" y="56" width="4" height="148" />
        <line x1="186" y1="104" x2="330" y2="104" />
        <line x1="186" y1="154" x2="330" y2="154" />
        <rect x="198" y="164" width="40" height="38" />
        <rect x="244" y="172" width="34" height="30" />
      </g>
      <Tag from={[101, 77]} at={[214, 22]} code="BEV-TEA-500" />
    </>
  ),
};

export function TradeScene({ kind, label }: { kind: SceneKind; label: string }) {
  return (
    <svg
      viewBox="0 0 360 240"
      role="img"
      aria-label={label}
      className="block h-auto w-full rounded-sm border border-line bg-canvas"
    >
      <Ground />
      {scenes[kind]()}
    </svg>
  );
}
