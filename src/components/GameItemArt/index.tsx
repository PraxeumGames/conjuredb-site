import type {ReactNode} from 'react';

export type ItemKind = 'sword' | 'shield' | 'potion' | 'mega' | 'bow' | 'stone' | 'ring';

const ART: Record<ItemKind, ReactNode> = {
  sword: <>
    <path d="M7 17.5 18.5 5l5-1.6-1.6 5L10 20Z" fill="#b9c9d6" stroke="#e4eced" />
    <path d="M9 18 21 6" stroke="#7a90a9" />
    <path d="m5 17 6.5 6.5" stroke="#efc177" strokeWidth="2.15" />
    <path d="m8 20-4 4" stroke="#a97856" strokeWidth="2.4" />
    <path d="m2.8 23.3 2 2" stroke="#efc177" strokeWidth="1.5" />
  </>,
  shield: <>
    <path d="M5 6 14 3l9 3v7c0 5-4 9-9 12-5-3-9-7-9-12Z" fill="#536b81" stroke="#d8ab65" strokeWidth="1.5" />
    <path d="M14 5v17m-6-10h12" stroke="#a4bdce" strokeWidth="1.2" />
    <circle cx="14" cy="12" r="2" fill="#e1ae61" />
  </>,
  potion: <>
    <path d="M11 5h6v6l4 4v5c0 2-1 3-3 3h-8c-2 0-3-1-3-3v-5l4-4Z" fill="#263544" stroke="#c1d1d6" />
    <path d="M8 16h12v4l-2 2h-8l-2-2Z" fill="#c86571" />
    <path d="M10 5h8" stroke="#d3996a" strokeWidth="2.5" />
    <path d="M10 16v3" stroke="#f0a3ab" />
  </>,
  mega: <>
    <path d="M10 5h8v6l5 4v6l-3 3H8l-3-3v-6l5-4Z" fill="#34404e" stroke="#c1d1d6" />
    <path d="M7 16h14v4l-2 2H9l-2-2Z" fill="#9475bc" />
    <path d="M9 5h10" stroke="#d3996a" strokeWidth="2.5" />
    <path d="M14 14v7m-3-3.5h6" stroke="#e0c3f5" />
  </>,
  bow: <>
    <path d="M7 4c18 3 19 16 0 20" fill="none" stroke="#d6a165" strokeWidth="2.1" />
    <path d="M7 4v20m1-10h15m-4-3 4 3-4 3" fill="none" stroke="#afc7c9" />
  </>,
  stone: <>
    <path d="m5 14 13-9 6 6-13 12-6-3Z" fill="#658780" stroke="#a8c0ac" />
    <path d="m5 14 7 3 12-6m-12 6-1 6" stroke="#c2d4b8" />
  </>,
  ring: <>
    <circle cx="14" cy="16" r="7" stroke="#d7a75d" strokeWidth="3" />
    <path d="m10 8 4-5 4 5-4 4Z" fill="#88b3b7" stroke="#bce2db" />
  </>,
};

/** Identical item glyphs in the shop, inventory and player sprite. */
export default function GameItemArt({kind, transform}: {kind: ItemKind; transform?: string}): ReactNode {
  return <g transform={transform} aria-hidden="true" strokeLinecap="round" strokeLinejoin="round">{ART[kind]}</g>;
}
