/**
 * Flat elevation of a kitchen wall, drawn in code so the hero needs no stock photo.
 * Same geometry in both variants so the comparison slider lines up exactly.
 */
type Variant = 'before' | 'after';

const palette = {
  before: {
    wall: '#E3DFD5',
    tile: '#EDEAE1',
    tileLine: '#CFCABD',
    door: '#D6CBB5',
    doorEdge: '#B5A88F',
    panel: '#C9BDA5',
    counter: '#8F8E86',
    counterEdge: '#77766F',
    kick: '#8E8369',
    handle: '#5B4A35',
    floor: '#B9AE98',
    glass: '#C7D6DB',
  },
  after: {
    wall: '#E3DFD5',
    tile: '#E7E9E3',
    tileLine: '#E7E9E3',
    door: '#2E5B4A',
    doorEdge: '#1D3F32',
    panel: '#2E5B4A',
    counter: '#C9A074',
    counterEdge: '#A98254',
    kick: '#1D3F32',
    handle: '#D9B26A',
    floor: '#B9AE98',
    glass: '#D5E3E8',
  },
} as const;

export function KitchenIllustration({ variant }: { variant: Variant }) {
  const c = palette[variant];
  const isBefore = variant === 'before';

  const upperLeft = [0, 1, 2].map((i) => 30 + i * (260 / 3));
  const upperRight = [0, 1, 2].map((i) => 510 + i * (260 / 3));
  const baseDoors = [0, 1, 2, 3, 4, 5].map((i) => 30 + i * (740 / 6));
  const upperW = 260 / 3;
  const baseW = 740 / 6;

  return (
    <svg viewBox="0 0 800 500" preserveAspectRatio="xMidYMid slice" role="img" aria-hidden="true">
      <rect width="800" height="500" fill={c.wall} />

      {/* backsplash */}
      <rect x="30" y="200" width="740" height="100" fill={c.tile} />
      {isBefore &&
        Array.from({ length: 12 }).map((_, i) => (
          <line key={`v${i}`} x1={30 + i * 62} y1="200" x2={30 + i * 62} y2="300" stroke={c.tileLine} strokeWidth="1" />
        ))}
      {isBefore &&
        [225, 250, 275].map((y) => (
          <line key={y} x1="30" y1={y} x2="770" y2={y} stroke={c.tileLine} strokeWidth="1" />
        ))}

      {/* window */}
      <rect x="318" y="62" width="164" height="146" rx="3" fill={c.doorEdge} opacity="0.9" />
      <rect x="326" y="70" width="148" height="130" fill={c.glass} />
      <line x1="400" y1="70" x2="400" y2="200" stroke={c.doorEdge} strokeWidth="4" />

      {/* upper cabinets */}
      {[...upperLeft, ...upperRight].map((x, i) => (
        <g key={`u${i}`}>
          <rect x={x} y="60" width={upperW} height="140" fill={c.door} stroke={c.doorEdge} strokeWidth="2" rx={isBefore ? 2 : 1} />
          {isBefore ? (
            <rect x={x + 9} y="69" width={upperW - 18} height="122" fill="none" stroke={c.panel} strokeWidth="3" />
          ) : null}
          {isBefore ? (
            <circle cx={x + upperW - 14} cy="186" r="4.5" fill={c.handle} />
          ) : (
            <rect x={x + 10} y="188" width={upperW - 20} height="3.5" rx="1.75" fill={c.handle} />
          )}
        </g>
      ))}

      {/* worktop */}
      <rect x="20" y="300" width="760" height="18" fill={c.counter} />
      <rect x="20" y="314" width="760" height="4" fill={c.counterEdge} />

      {/* hob + tap */}
      <rect x="352" y="296" width="96" height="6" rx="2" fill="#2B2F2E" />
      <path d="M170 300 v-34 q0 -12 12 -12 h10" fill="none" stroke={isBefore ? '#8A8A86' : '#C9CCC8'} strokeWidth="6" strokeLinecap="round" />

      {/* base cabinets */}
      {baseDoors.map((x, i) => (
        <g key={`b${i}`}>
          <rect x={x} y="318" width={baseW} height="134" fill={c.door} stroke={c.doorEdge} strokeWidth="2" rx={isBefore ? 2 : 1} />
          {isBefore ? (
            <rect x={x + 10} y="330" width={baseW - 20} height="110" fill="none" stroke={c.panel} strokeWidth="3" />
          ) : null}
          {isBefore ? (
            <circle cx={x + (i % 2 ? 14 : baseW - 14)} cy="338" r="4.5" fill={c.handle} />
          ) : (
            <rect x={x + 12} y="324" width={baseW - 24} height="3.5" rx="1.75" fill={c.handle} />
          )}
        </g>
      ))}

      {/* plinth + floor */}
      <rect x="30" y="452" width="740" height="10" fill={c.kick} />
      <rect y="462" width="800" height="38" fill={c.floor} />
    </svg>
  );
}
