import type { ReactNode } from 'react';

/*
 * Original line drawings of trading environments, in one consistent language: front elevations
 * on a ground line with dimension ticks, 1.25 px ink hairlines, and one item drawn in Precision
 * Indigo with a leader to the sample deal it belongs to. They depict environments, not Briznex customers.
 * Wrapped in a Reveal, a scene draws once in order: ground, structure, highlighted item, reference.
 */

export type SceneKind = 'wholesale' | 'distribution' | 'port' | 'factory';

const INK = 'var(--color-fg-secondary)';
const SOFT = 'var(--color-line-input)';
const BRAND = 'var(--color-selected)';

function Box({ x, y, w, h, hl }: { x: number; y: number; w: number; h: number; hl?: boolean }) {
  return (
    <g className={hl ? 'mk-s-hl' : undefined}>
      <rect
        x={x}
        y={y}
        width={w}
        height={h}
        fill={hl ? 'var(--color-surface-brand-subtle)' : 'var(--color-surface)'}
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

/** A shipping container in elevation: ribbed side, doors at the right end. */
function Container({ x, y, hl }: { x: number; y: number; hl?: boolean }) {
  const stroke = hl ? BRAND : INK;
  return (
    <g className={hl ? 'mk-s-hl' : undefined}>
      <rect
        x={x}
        y={y}
        width="56"
        height="26"
        fill={hl ? 'var(--color-surface-brand-subtle)' : 'var(--color-surface)'}
        stroke={stroke}
        strokeWidth={hl ? 1.5 : 1.25}
      />
      {[8, 16, 24, 32, 40].map((dx) => (
        <line
          key={dx}
          x1={x + dx}
          y1={y + 4}
          x2={x + dx}
          y2={y + 22}
          stroke={hl ? BRAND : SOFT}
          strokeWidth="1"
        />
      ))}
      <line x1={x + 48} y1={y} x2={x + 48} y2={y + 26} stroke={stroke} strokeWidth="1" />
    </g>
  );
}

function Tag({ from, at, code }: { from: [number, number]; at: [number, number]; code: string }) {
  const [x, y] = at;
  return (
    <g className="mk-s-tag">
      <path
        className="mk-s-leader"
        pathLength={1}
        d={`M${from[0]} ${from[1]} L${from[0]} ${y + 11} L${x} ${y + 11}`}
        fill="none"
        stroke={BRAND}
        strokeWidth="1"
      />
      <circle cx={from[0]} cy={from[1]} r="2.5" fill={BRAND} />
      <rect x={x} y={y} width="86" height="22" rx="3" fill="var(--color-surface)" stroke={BRAND} />
      <text
        x={x + 43}
        y={y + 15}
        textAnchor="middle"
        fontSize="10.5"
        fontFamily="ui-monospace, SFMono-Regular, Menlo, Consolas, monospace"
        fill="var(--color-fg-link)"
      >
        {code}
      </text>
    </g>
  );
}

function Ground() {
  return (
    <g className="mk-s-ground" stroke={SOFT} strokeWidth="1">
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
      <Tag from={[160, 111]} at={[214, 18]} code="PI-2026-019" />
    </>
  ),
  distribution: () => (
    <>
      <rect x="24" y="44" width="150" height="160" fill="var(--color-surface)" stroke={INK} strokeWidth="1.25" />
      <rect x="40" y="70" width="118" height="134" fill="none" stroke={INK} strokeWidth="1.25" />
      <g stroke={SOFT}>
        {[82, 94, 106, 118].map((y) => (
          <line key={y} x1="40" y1={y} x2="158" y2={y} />
        ))}
      </g>
      <rect x="24" y="44" width="150" height="14" fill="none" stroke={INK} strokeWidth="1.25" />
      <g stroke={INK} strokeWidth="1.25" fill="var(--color-surface)">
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
        fill="var(--color-surface)"
        stroke={INK}
        strokeWidth="1.25"
        strokeLinejoin="round"
      />
      <path d="M288 120v30h32" fill="none" stroke={INK} strokeWidth="1.25" />
      <line x1="206" y1="140" x2="272" y2="140" stroke={SOFT} strokeWidth="1.25" />
      <g fill="var(--color-surface)" stroke={INK} strokeWidth="1.25">
        <circle cx="222" cy="204" r="11" />
        <circle cx="298" cy="204" r="11" />
      </g>
      <Tag from={[103, 148]} at={[196, 20]} code="PI-2026-016" />
    </>
  ),
  port: () => (
    <>
      {/* Gantry crane lifting a container onto the stack */}
      <g fill={INK}>
        <rect x="40" y="58" width="3" height="146" />
        <rect x="96" y="58" width="3" height="146" />
        <rect x="30" y="54" width="176" height="4" />
      </g>
      <rect x="138" y="58" width="18" height="10" fill="var(--color-surface)" stroke={INK} strokeWidth="1.25" />
      <line x1="147" y1="68" x2="147" y2="98" stroke={INK} strokeWidth="1" />
      <Container x={125} y={98} hl={false} />
      {/* Container stack on the quay */}
      <Container x={204} y={178} />
      <Container x={204} y={152} />
      <Container x={204} y={126} hl />
      <Container x={264} y={178} />
      <Container x={264} y={152} />
      <Tag from={[226, 126]} at={[246, 92]} code="PI-2026-017" />
    </>
  ),
  factory: () => (
    <>
      <rect x="214" y="44" width="14" height="46" fill="var(--color-surface)" stroke={INK} strokeWidth="1.25" />
      <path
        d="M30 100V80L74 100V80L118 100V80L162 100V80L206 100V80L250 100V204H30z"
        fill="var(--color-surface)"
        stroke={INK}
        strokeWidth="1.25"
        strokeLinejoin="round"
      />
      <g fill="none" stroke={INK} strokeWidth="1.25">
        {[44, 82, 120, 158].map((x) => (
          <rect key={x} x={x} y="120" width="26" height="22" />
        ))}
        <rect x="196" y="150" width="40" height="54" />
      </g>
      <g stroke={SOFT}>
        {[162, 174, 186].map((y) => (
          <line key={y} x1="196" y1={y} x2="236" y2={y} />
        ))}
      </g>
      <rect x="268" y="196" width="64" height="8" fill="var(--color-surface)" stroke={INK} strokeWidth="1.25" />
      <Row
        x={270}
        base={196}
        sizes={[
          [28, 24],
          [28, 24],
        ]}
      />
      <Row x={270} base={172} sizes={[[28, 24]]} hl={0} />
      <Tag from={[284, 148]} at={[250, 98]} code="PI-2026-018" />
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
      <g className="mk-s-body">{scenes[kind]()}</g>
    </svg>
  );
}
