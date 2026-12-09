import type {CSSProperties, ReactNode} from 'react';
import clsx from 'clsx';
import Link from '@docusaurus/Link';
import {DEVICE_STATUS_H, DeviceFrame} from '@site/src/components/Glyphs';
import GameItemArt, {type ItemKind} from '@site/src/components/GameItemArt';
import {A, C, CodeWindow, F, K, T, type CodeTab} from '@site/src/components/CodeWindow';
import DemoStage, {CompilerNotes, type DemoStep} from '@site/src/components/DemoStage';
import styles from './styles.module.css';

// "Meta and core in one architecture", in the DemoStage shell: the inventory
// UI view (persistent state, the meta) on the left, the battlefield (per-frame
// state, the core) on the right, and the two connections between them —
// equipped stats flow into the fight through an indexed join, a hit flows
// back into progression as a command.

type Box = {x: number; y: number; w: number; h: number};
type Label = {x: number; y: number; lines: string[]};
type Layout = {w: number; h: number; font: number; device: Box; field: Box; down: string; up: string; downLabel: Label; upLabel: Label};

const WIDE: Layout = {
  w: 640,
  h: 300,
  font: 13,
  device: {x: 30, y: 20, w: 150, h: 260},
  field: {x: 442, y: 20, w: 183, h: 260},
  down: 'M186 108 C 290 108, 350 108, 436 108',
  up: 'M436 212 C 350 212, 290 212, 186 248',
  downLabel: {x: 320, y: 86, lines: ['equipped stats → Collision', '(indexed join)']},
  upLabel: {x: 320, y: 190, lines: ['HitEvent → Progression.AddXp', 'after frame commit']},
};
const NARROW: Layout = {
  w: 340,
  h: 300,
  font: 14.5,
  device: {x: 2, y: 20, w: 120, h: 260},
  field: {x: 218, y: 20, w: 120, h: 260},
  down: 'M126 108 C 160 108, 180 108, 214 108',
  up: 'M214 212 C 180 212, 160 212, 126 248',
  downLabel: {x: 170, y: 84, lines: ['indexed', 'join']},
  upLabel: {x: 170, y: 188, lines: ['AddXp', 'after commit']},
};

const INVENTORY: {name: string; kind: ItemKind}[] = [
  {name: 'Sword +12', kind: 'sword'},
  {name: 'Bow', kind: 'bow'},
  {name: 'Ring', kind: 'ring'},
  {name: 'Potion ×3', kind: 'potion'},
];
const SCENE_LABELS = [
  'Sword +12 is equipped in persistent inventory. XP is 1,240.',
  'The fighter approaches an orb in the ephemeral arena. Collision reads the equipped stats through an indexed join. XP is still 1,240.',
  'The fighter’s controller overlaps the orb in the current frame and emits HitEvent. This is an ephemeral event; persistent XP is still 1,240.',
  'After frame commit, HitEvent becomes Progression.AddXp. Persistent inventory XP rises by 25, from 1,240 to 1,265.',
];

// Deterministic "random" so server and client render the same battlefield.
function rand(seed: number) {
  const x = Math.sin(seed * 999.13) * 43758.5453;
  return x - Math.floor(x);
}
const UNITS = Array.from({length: 34}, (_, i) => ({
  x: rand(i + 1),
  y: rand(i + 101),
  dx: (rand(i + 201) - 0.5) * 12,
  dy: (rand(i + 301) - 0.5) * 12,
  dur: 3 + rand(i + 401) * 4,
  team: i % 3 === 0,
}));

const STEPS: DemoStep[] = [
  {
    id: 'equip',
    label: 'equip the sword',
    narration: 'Equip Sword +12 in persistent inventory. The equipment and XP belong to the game state that survives the frame.',
  },
  {
    id: 'approach',
    label: 'approach the orb',
    narration: 'The fighter and orb are in ephemeral, per-frame state. The Collision system can read the equipped sword’s stats through an indexed join without copying the inventory into the frame.',
  },
  {
    id: 'collision',
    label: 'collide · emit HitEvent',
    narration: 'The controller overlaps the orb. Collision emits a HitEvent in the ephemeral frame. Nothing has written to persistent XP yet.',
  },
  {
    id: 'xp',
    label: 'commit · add persistent XP',
    narration: 'After frame commit, the hit becomes a Progression.AddXp command. It adds 25 XP to persistent progression, and the inventory shows 1,265 XP.',
  },
];

const SCHEMA: CodeTab[] = [
  {
    name: 'game.conjure',
    lang: 'schema',
    lines: [
      <C>// persistent — the meta</C>,
      <><K>table</K> <T>Inventory</T> {'{ … }'}</>,
      <><K>table</K> <T>Progression</T> {'{ … }'}</>,
      <>{' '}</>,
      <C>// per-frame — the core</C>,
      <><K>ephemeral table</K> <T>Unit</T> {'{ … }'}</>,
      <><K>event table</K> <T>HitEvent</T> {'{ … }'}</>,
      <><K>system</K> <F>Collision</F>(phase: <A>fixed_update</A>)</>,
    ],
  },
];
const COMPILER = [
  'join Inventory on index in Collision',
  'Collision emits HitEvent in the ephemeral frame',
  'after frame commit: HitEvent → Progression.AddXp in persistent state',
  'one planner joins live frame state to persistent indexes',
];

function Scene({L, index, className}: {L: Layout; index: number; className: string}) {
  const {device, field} = L;
  const collided = index === 2;
  const committed = index === 3;
  const orbX = field.w * .73;
  const controllerX = field.w * (index === 0 ? .31 : index === 1 ? .40 : .59);
  const orbY = 151;
  return (
    <svg
      className={className}
      viewBox={`0 0 ${L.w} ${L.h}`}
      role="img"
      style={{fontSize: L.font}}
      aria-label={SCENE_LABELS[index]}>
      {/* The meta UI view */}
      <DeviceFrame x={device.x} y={device.y} width={device.w} height={device.h}>
        <text className={styles.screenTitle} x={12} y={DEVICE_STATUS_H + 16}>
          inventory
        </text>
        {INVENTORY.map(({name, kind}, i) => (
          <g key={kind} transform={`translate(8 ${DEVICE_STATUS_H + 27 + i * 31})`}>
            <rect className={clsx(styles.inventoryRow, i === 0 && styles.equippedRow)} width={device.w - 16} height={26} rx={5} />
            <GameItemArt kind={kind} transform="translate(2 2) scale(.78)" />
            <text className={styles.item} x={27} y={17}>{name}</text>
          </g>
        ))}
        <text className={styles.inventoryLabel} x={12} y={DEVICE_STATUS_H + 162}>PERSISTENT STATE</text>
        {committed && <rect className={styles.rowLit} x={6} y={device.h - 40} width={device.w - 12} height={26} rx={5} />}
        <text className={styles.xp} x={12} y={device.h - 22}>
          XP {committed ? '1,265' : '1,240'}
        </text>
      </DeviceFrame>

      {/* The core: units, and the player's unit carrying the sword */}
      <g transform={`translate(${field.x} ${field.y})`}>
        <rect className={styles.field} width={field.w} height={field.h} rx={10} />
        <svg x={1} y={1} width={field.w - 2} height={field.h - 2} viewBox="0 0 180 260" preserveAspectRatio="none" className={styles.terrain} aria-hidden="true">
          <path d="M0 124 35 71l23 24 32-48 61 72 29-34v138H0Z" fill="#344352" />
          <path d="m0 147 45-41 47 40 51-16 37 34v91H0Z" fill="#283a43" />
          <path d="m0 244 132-99-11 38 59 19v58H0Z" fill="#43534d" />
          <path d="M0 196 27 168l19 11 13-18m54 58 16-27 21 11 17-28M0 227l40-21 27 7" fill="none" stroke="#859b8e" strokeOpacity=".36" />
          <path d="M0 233c26-10 55 0 92 3s60-9 88-22v46H0Z" fill="#202c35" />
        </svg>
        <text className={styles.fieldTitle} x={10} y={20}>EPHEMERAL FRAME</text>
        <path className={styles.fieldRule} d={`M10 28H${field.w - 10}`} />
        {UNITS.map((u, i) => (
          <circle
            key={i}
            className={u.team ? styles.unitB : styles.unit}
            cx={12 + u.x * (field.w - 24)}
            cy={102 + u.y * (field.h - 155)}
            r={1.7}
            style={{'--dx': `${u.dx}px`, '--dy': `${u.dy}px`, animationDuration: `${u.dur}s`} as CSSProperties}
          />
        ))}
        <path className={styles.approachTrail} d={`M${field.w * .31} ${orbY}H${orbX}`} />
        <g transform={`translate(${orbX} ${orbY})`} data-orb={committed ? 'spent' : 'active'}>
          <circle className={styles.orbHalo} r={collided ? 18 : 15} />
          <circle className={styles.orb} r={collided ? 10 : 8} />
          <circle cx="-2.5" cy="-2.5" r="2" fill="#ffe6aa" />
          {collided && <path className={styles.contactFlash} d="M-23 0h8M15 0h8M0-23v8M-16-16l5 5M16-16l-5 5M16 16l-5-5" />}
        </g>
        <g className={styles.controller} style={{transform: `translate(${controllerX}px, 135px)`}}>
          <circle className={clsx(styles.collider, collided && styles.colliderHit)} cx="0" cy="16" r={19} />
          <ellipse cx="0" cy="39" rx="27" ry="7" fill="#0f1822" opacity=".62" />
          <path d="m-15 0-13 30 39 5 7-29" fill="#633f49" stroke="#a97772" />
          <path d="m-15 23 0 13h8l6-14m5 1 4 14h10l-2-18" fill="#718394" stroke="#1b2636" />
          <path d="m-16-2 7-13h16l10 13-4 26h-25Z" fill="#778c9c" stroke="#d0dde0" strokeWidth="1.4" />
          <path d="m-10 4 11 8 11-8m-19 14h16" fill="none" stroke="#384957" />
          <path d="M-9-16v-10l10-6 10 6v10l-7 6H-3Z" fill="#a5b7c1" stroke="#d5dddb" />
          <path d="M-6-19h14" stroke="#2e3b4d" strokeWidth="2" />
          <path d="M12-1l9 10 6-8" stroke="#d6dbe0" strokeWidth="5" strokeLinecap="round" />
          <path d="m-12 0-9 12" stroke="#a5b7c1" strokeWidth="5" strokeLinecap="round" />
          {index >= 1 && (
            <g transform="translate(27 1)">
              {/* Offset the sword by its hilt center, then draw the glove over its grip. */}
              <GameItemArt kind="sword" transform="scale(.93) translate(-6 -22)" />
              <circle r="2.6" fill="#c8d3d9" stroke="#62778a" strokeWidth=".75" />
            </g>
          )}
        </g>
        <text className={styles.fieldLoadout} x={field.w / 2} y={field.h - 34} textAnchor="middle">
          {index < 2 ? 'CONTROLLER + ORB' : collided ? 'HitEvent emitted' : 'FRAME COMMITTED'}
        </text>
      </g>

      {/* The two connections stay lit once used; the current step's carries a travelling pulse */}
      <path className={clsx(styles.track, index >= 1 && styles.trackOn)} d={L.down} />
      {index === 1 && <path className={styles.pulse} d={L.down} />}
      <path className={clsx(styles.track, committed && styles.trackOn)} d={L.up} />
      {committed && <path className={styles.pulse} d={L.up} />}
      {collided && (
        <g transform={`translate(${L.upLabel.x} ${L.upLabel.y + 3})`}>
          <rect className={styles.eventChip} x={L.w < 400 ? -40 : -55} y={-13} width={L.w < 400 ? 80 : 110} height={24} rx={6} />
          <text className={styles.eventChipLabel} textAnchor="middle" y={3}>HitEvent</text>
          <text className={styles.eventChipStatus} textAnchor="middle" y={23}>in frame</text>
        </g>
      )}
      {[L.downLabel, ...(committed ? [L.upLabel] : [])].map((lab, k) => (
        <text key={k} className={clsx(styles.label, index >= 1 && styles.labelOn)} x={lab.x} y={lab.y} textAnchor="middle">
          {lab.lines.map((line, j) => (
            <tspan key={line} x={lab.x} dy={j ? '1.25em' : 0}>
              {line}
            </tspan>
          ))}
        </text>
      ))}
    </svg>
  );
}

export default function MetaCore(): ReactNode {
  return (
    <div className={styles.root}>
      <DemoStage
        title="meta and core, one schema"
        steps={STEPS}
        costLine="0 B per frame · one planner"
        codeTabs={[
          {id: 'schema', label: 'schema sketch', content: <><p>Illustrative excerpt; the browser animation does not run this schema.</p><CodeWindow tabs={SCHEMA} dense /></>},
          {id: 'compiler', label: 'what the compiler does', content: <CompilerNotes lines={COMPILER} />},
        ]}>
        {({index, run}) => (
          <div key={run} className={styles.stage}>
            <Scene L={WIDE} index={index} className={styles.wide} />
            <Scene L={NARROW} index={index} className={styles.narrow} />
          </div>
        )}
      </DemoStage>
      <p className={styles.proof}>
        Arena sample · 100 000 units · 171 µs per frame on IL2CPP + Burst · 0 B allocated{' '}
        <Link to="/docs/examples/arena-ecs">methodology →</Link>
      </p>
    </div>
  );
}
