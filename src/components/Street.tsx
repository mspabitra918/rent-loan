import { useId } from "react";

type Building = {
  x: number;
  width: number;
  height: number;
  floors: 2 | 3;
  wall: string;
  trim: string;
  roof: "cornice" | "gable" | "mansard" | "tank" | "chimney";
  /** Which window column holds the front door. */
  doorColumn: number;
  door: string;
  /** Awning colour. Makes the ground floor a shop. */
  shop?: string;
  fireEscape?: boolean;
};

const WIDTH = 2400;
const GROUND = 322;
const PAVEMENT = 20;
const GROUND_FLOOR = 88;
const WINDOW = { width: 26, height: 38 };

const INK = "#13203a";
const STONE = "#f7efe2";
const LIT = "#ffcf4a";

const BRICK = { wall: "#c4553d", trim: "#963a27" };
const SAND = { wall: "#efd3a4", trim: "#c79f63" };
const SLATE = { wall: "#5b7fab", trim: "#3d5c86" };
const ROSE = { wall: "#e79b83", trim: "#bf6d56" };
const CHALK = { wall: "#f8f5ef", trim: "#b9c3d0" };
const PLUM = { wall: "#8f4f5d", trim: "#6b3543" };

const BUILDINGS: Building[] = [
  {
    x: 0,
    width: 196,
    height: 266,
    floors: 3,
    ...SAND,
    roof: "chimney",
    doorColumn: 1,
    door: "#2f6b57",
  },
  { x: 196, width: 150, height: 214, floors: 2, ...SLATE, roof: "tank", doorColumn: 2, door: INK },
  { x: 346, width: 172, height: 212, floors: 2, ...BRICK, roof: "gable", doorColumn: 0, door: INK },
  {
    x: 564,
    width: 152,
    height: 268,
    floors: 3,
    ...ROSE,
    roof: "cornice",
    doorColumn: 2,
    door: "#2f6b57",
  },
  {
    x: 716,
    width: 142,
    height: 212,
    floors: 2,
    ...CHALK,
    roof: "mansard",
    doorColumn: 0,
    door: "#c4553d",
  },
  {
    x: 858,
    width: 204,
    height: 280,
    floors: 3,
    ...BRICK,
    roof: "cornice",
    doorColumn: 1,
    door: LIT,
    fireEscape: true,
  },
  {
    x: 1062,
    width: 156,
    height: 218,
    floors: 2,
    ...SAND,
    roof: "chimney",
    doorColumn: 2,
    door: INK,
    shop: "#2f6b57",
  },
  {
    x: 1264,
    width: 178,
    height: 264,
    floors: 3,
    ...SLATE,
    roof: "tank",
    doorColumn: 0,
    door: "#c4553d",
  },
  { x: 1442, width: 156, height: 212, floors: 2, ...PLUM, roof: "gable", doorColumn: 2, door: LIT },
  {
    x: 1598,
    width: 192,
    height: 272,
    floors: 3,
    ...CHALK,
    roof: "cornice",
    doorColumn: 3,
    door: INK,
    shop: "#c4553d",
  },
  {
    x: 1790,
    width: 160,
    height: 214,
    floors: 2,
    ...BRICK,
    roof: "mansard",
    doorColumn: 1,
    door: "#2f6b57",
  },
  { x: 1996, width: 200, height: 266, floors: 3, ...ROSE, roof: "tank", doorColumn: 0, door: INK },
  {
    x: 2196,
    width: 204,
    height: 218,
    floors: 2,
    ...PLUM,
    roof: "chimney",
    doorColumn: 3,
    door: LIT,
    shop: "#5b7fab",
  },
];
const TREES = [541, 1241, 1973];
const LAMPS = [706, 1052, 1588, 2186, 336];
/** Distant rooftops: x, width, height. */
const SKYLINE = [
  [60, 90, 292],
  [330, 70, 268],
  [500, 80, 300],
  [690, 110, 262],
  [830, 60, 306],
  [1040, 70, 284],
  [1130, 150, 252],
  [1220, 60, 296],
  [1420, 90, 270],
  [1500, 70, 304],
  [1770, 90, 286],
  [1940, 70, 262],
  [2170, 90, 298],
  [2290, 80, 270],
];
const NIGHT_WALLS = ["#1c2a4b", "#223257", "#192543"];

type Palette = { wall: string; trim: string; stone: string; night: boolean };

function Roof({ building, wall, trim, stone }: { building: Building } & Palette) {
  const { x, width, height, roof } = building;
  const top = GROUND - height;
  const right = x + width;
  if (roof === "gable") {
    const middle = x + width / 2;
    return (
      <>
        <path d={`M${x} ${top + 1}L${middle} ${top - 42}L${right} ${top + 1}z`} fill={wall} />
        <path d={`M${middle} ${top - 42}L${right} ${top + 1}H${middle}z`} opacity=".1" />
        <path
          d={`M${x - 5} ${top + 2}L${middle} ${top - 43}L${right + 5} ${top + 2}`}
          fill="none"
          stroke={trim}
          strokeWidth="8"
          strokeLinejoin="round"
        />
        <circle cx={middle} cy={top - 13} r="9" fill={INK} stroke={stone} strokeWidth="3" />
      </>
    );
  }
  if (roof === "mansard") {
    return (
      <>
        <path d={`M${x} ${top}l12-40H${right - 12}l12 40z`} fill={trim} />
        <path d={`M${right - 34} ${top}l-6-40h28l12 40z`} opacity=".12" />
        {[0.28, 0.72].map((at) => (
          <g key={at} transform={`translate(${x + width * at} ${top})`}>
            <path d="M-15-4v-22a15 13 0 0 1 30 0v22z" fill={stone} />
            <path d="M-9-4v-20a9 8 0 0 1 18 0v20z" fill={INK} />
          </g>
        ))}
        <rect x={x - 4} y={top - 5} width={width + 8} height="9" rx="1.5" fill={stone} />
      </>
    );
  }
  return (
    <>
      {roof === "tank" && (
        <g transform={`translate(${x + 26} ${top})`}>
          <path d="M5 0v-18M35 0v-18M5 0l30-14M35 0L5-14" stroke={trim} strokeWidth="3" />
          <path d="M0-46h40v29H0z" fill={trim} />
          <path d="M27-46h13v29H27z" opacity=".2" />
          <path d="M-3-45L20-60 43-45z" fill={wall} />
          <path d="M0-38h40M0-25h40" stroke={wall} strokeWidth="1.5" opacity=".7" />
        </g>
      )}
      {roof === "chimney" &&
        [x + 22, right - 46].map((left) => (
          <g key={left}>
            <rect x={left} y={top - 24} width="22" height="26" fill={wall} />
            <rect x={left + 14} y={top - 24} width="8" height="26" opacity=".14" />
            <rect x={left - 3} y={top - 28} width="28" height="6" rx="1" fill={trim} />
          </g>
        ))}
      <rect x={x + 2} y={top + 6} width={width - 4} height="7" opacity=".16" />
      <rect x={x - 5} y={top - 7} width={width + 10} height="14" rx="2" fill={trim} />
      <rect x={x - 5} y={top - 7} width={width + 10} height="4" rx="2" fill="#fff" opacity=".25" />
      {roof === "cornice" && (
        <path
          d={`M${x + 6} ${top + 11}H${right - 4}`}
          stroke={trim}
          strokeWidth="8"
          strokeDasharray="5 9"
        />
      )}
    </>
  );
}

function Door({
  x,
  color,
  stone,
  night,
}: {
  x: number;
  color: string;
  stone: string;
  night: boolean;
}) {
  return (
    <g transform={`translate(${x} ${GROUND})`}>
      <path d="M-20 0v-60a20 18 0 0 1 40 0V0z" fill={stone} />
      <path d="M-14-6v-52a14 13 0 0 1 28 0v52z" fill={color} />
      <path d="M-11-55a11 10 0 0 1 22 0z" fill={night ? LIT : "#cde5f9"} />
      <path d="M-9-48H-2v17h-7zM2-48h7v17H2zM-9-26H-2v14h-7zM2-26h7v14H2z" opacity=".16" />
      <circle cx="9" cy="-28" r="1.8" fill={color === LIT ? INK : LIT} />
      <path d="M-24-6h48v6h-48z" fill={stone} />
      <path d="M-24-1h48v1h-48zM-20-6h40v1h-40z" opacity=".22" />
    </g>
  );
}

function Shop({
  building,
  doorX,
  stone,
  night,
}: {
  building: Building;
  doorX: number;
  stone: string;
  night: boolean;
}) {
  const left = building.x + 10;
  const width = building.width - 20;
  const stripes = Math.floor(width / 12);
  const stripe = width / stripes;
  const doorOnLeft = doorX < building.x + building.width / 2;
  const glassX = doorOnLeft ? doorX + 28 : left + 6;
  const glassWidth = doorOnLeft ? left + width - 6 - glassX : doorX - 28 - glassX;
  const y = GROUND - 80;
  return (
    <>
      <rect x={glassX - 4} y={y + 18} width={glassWidth + 8} height="62" fill={stone} />
      <rect x={glassX} y={y + 20} width={glassWidth} height="42" fill={night ? LIT : "#33507a"} />
      <path
        d={`M${glassX + 14} ${y + 62}l16-42h14l-16 42z`}
        fill="#fff"
        opacity={night ? 0.25 : 0.14}
      />
      <path d={`M${left} ${y + 24}h${width}v5H${left}z`} opacity=".18" />
      {Array.from({ length: stripes }, (_, i) => (
        <path
          key={i}
          d={`M${left + i * stripe} ${y}h${stripe}v20a${stripe / 2} 6 0 0 1 ${-stripe} 0z`}
          fill={i % 2 ? stone : building.shop}
          opacity={night ? 0.55 : 1}
        />
      ))}
    </>
  );
}

function House({
  building,
  index,
  id,
  night,
}: {
  building: Building;
  index: number;
  id: string;
  night: boolean;
}) {
  const { x, width, height, floors, doorColumn, shop, fireEscape } = building;
  const palette: Palette = night
    ? { wall: NIGHT_WALLS[index % NIGHT_WALLS.length] ?? "#1c2a4b", trim: "#2d3f68", stone: "#3a4d78", night }
    : { wall: building.wall, trim: building.trim, stone: STONE, night };
  const { wall, trim, stone } = palette;
  const top = GROUND - height;
  const columns = Math.round((width - 12) / 46);
  const pitch = (width - 16) / columns;
  const centre = (column: number) => x + 8 + pitch * (column + 0.5);
  const floorHeight = (height - GROUND_FLOOR - 18) / floors;
  const floorY = (floor: number) =>
    top + 20 + floor * floorHeight + (floorHeight - WINDOW.height) / 2;
  const doorX = centre(doorColumn);

  return (
    <g>
      <Roof building={building} {...palette} />
      <rect x={x} y={top} width={width} height={height} fill={wall} />
      {/* A few exposed bricks. */}
      <path
        d={Array.from({ length: 16 }, (_, i) => {
          const across = (i * 61 + index * 23) % (width - 34);
          const down = 24 + ((i * 47 + index * 11) % (height - 50));
          return `M${x + 6 + across} ${top + down}h9m3 0h6m-14 5h9`;
        }).join("")}
        stroke={trim}
        strokeWidth="2.5"
        opacity=".4"
      />
      {/* Light comes from the left. */}
      <rect x={x} y={top} width="3" height={height} fill="#fff" opacity={night ? 0.06 : 0.3} />
      <rect x={x + width - 12} y={top} width="12" height={height} opacity=".12" />

      {Array.from({ length: floors * columns }, (_, i) => {
        const pick = (i * 5 + index * 3) % 7;
        const lit = night ? pick < 3 : pick === 0;
        const kind = lit ? "lit" : pick === 4 ? "blind" : "dark";
        const left = centre(i % columns) - WINDOW.width / 2;
        const y = floorY(Math.floor(i / columns));
        return (
          <g key={i}>
            <use href={`#${id}-${kind}`} x={left} y={y} />
            {pick === 2 && !fireEscape && <use href={`#${id}-flowers`} x={left} y={y} />}
          </g>
        );
      })}

      {fireEscape &&
        Array.from({ length: floors }, (_, floor) => {
          const left = centre(columns - 2) - 18;
          const run = centre(columns - 1) + 18 - left;
          const y = floorY(floor) + WINDOW.height + 5;
          return (
            <g key={floor} fill="none" stroke={night ? "#0d1530" : INK} strokeWidth="2">
              <path d={`M${left} ${y}h${run}M${left} ${y - 13}h${run}`} />
              <path
                d={`M${left + 1} ${y - 6.5}h${run - 2}`}
                strokeWidth="13"
                strokeDasharray="1.2 5"
              />
              {floor < floors - 1 && (
                <path
                  d={`M${left + 12} ${y}l${run - 34} ${floorHeight}m8 0l${34 - run} ${-floorHeight}`}
                />
              )}
            </g>
          );
        })}

      <rect x={x} y={GROUND - GROUND_FLOOR} width={width} height="5" fill={trim} />
      <rect x={x} y={GROUND - 12} width={width} height="12" fill={trim} />
      {shop ? (
        <Shop building={building} doorX={doorX} stone={stone} night={night} />
      ) : (
        Array.from({ length: columns }, (_, column) =>
          column === doorColumn ? null : (
            <use
              key={column}
              href={`#${id}-${(column + index) % 3 ? "dark" : "lit"}`}
              x={centre(column) - WINDOW.width / 2}
              y={GROUND - 66}
            />
          ),
        )
      )}
      <Door x={doorX} color={building.door} stone={stone} night={night} />
    </g>
  );
}

/** Window shapes shared by every building in one street. */
function Windows({ id, night }: { id: string; night: boolean }) {
  const frame = night ? "#3a4d78" : STONE;
  const { width: w, height: h } = WINDOW;
  const surround = (
    <>
      <path d={`M-3-5h${w + 6}v5h-${w + 6}z`} fill={frame} />
      <path d={`M0 0h${w}v${h}H0z`} fill={frame} />
      <path d={`M-4 ${h}h${w + 8}v5h-${w + 8}z`} fill={frame} />
      <path d={`M-4 ${h + 5}h${w + 8}v3h-${w + 8}z`} opacity=".18" />
    </>
  );
  const bars = (
    <path d={`M${w / 2} 3v${h - 6}M3 ${h / 2}h${w - 6}`} stroke={frame} strokeWidth="2" />
  );
  const pane = `M3 3h${w - 6}v${h - 6}H3z`;
  return (
    <defs>
      <g id={`${id}-dark`}>
        {surround}
        <path d={pane} fill={night ? "#0f1833" : "#33507a"} />
        <path d="M3 24L18 3h5L3 31z" fill="#fff" opacity={night ? 0.06 : 0.2} />
        {bars}
      </g>
      <g id={`${id}-blind`}>
        {surround}
        <path d={pane} fill={night ? "#0f1833" : "#33507a"} />
        <path d={`M3 3h${w - 6}v14H3z`} fill={night ? "#2d3f68" : "#dfe7ef"} />
        {bars}
      </g>
      <g id={`${id}-lit`}>
        {surround}
        <path d={pane} fill={LIT} />
        <path d={`M3 3h7q0 18-7 26zM${w - 3} 3h-7q0 18 7 26z`} fill="#f09a3e" />
        {bars}
      </g>
      <g id={`${id}-flowers`}>
        <path d="M-1 36q4-9 8-2q3-9 7-1q4-8 7 0q4-6 6 3z" fill={night ? "#27466a" : "#3f8f6b"} />
        {!night && (
          <path
            d="M3 31h.1M10 29h.1M16 31h.1M23 30h.1"
            stroke="#ff7f6b"
            strokeWidth="5"
            strokeLinecap="round"
          />
        )}
        <path d="M-2 36h30l-2 8H0z" fill={night ? "#2d3f68" : "#8a4a33"} />
      </g>
    </defs>
  );
}

function Tree({ x, night }: { x: number; night: boolean }) {
  const [dark, mid, light] = night
    ? ["#1d3355", "#24406a", "#2c4c7a"]
    : ["#2f7a5a", "#3f966e", "#63b387"];
  return (
    <g transform={`translate(${x} ${GROUND})`}>
      <path
        d="M-4 0l1-62h6l1 62zM0-40l13-18M0-48l-12-16"
        fill={night ? "#2d3f68" : "#7a4a35"}
        stroke={night ? "#2d3f68" : "#7a4a35"}
        strokeWidth="3"
      />
      <path
        d="M-28-72a20 20 0 0 1 8-34a22 22 0 0 1 41 0a20 20 0 0 1 8 34a18 18 0 0 1-29 9a18 18 0 0 1-28-9z"
        fill={mid}
      />
      <path
        d="M29-72a20 20 0 0 0-8-34q-2 30-32 42a18 18 0 0 0 11 1a18 18 0 0 0 29-9z"
        fill={dark}
      />
      <path
        d="M-19-88a12 12 0 0 1 14-21M-20-76h.1"
        fill="none"
        stroke={light}
        strokeWidth="6"
        strokeLinecap="round"
      />
    </g>
  );
}

function Lamp({ x, night }: { x: number; night: boolean }) {
  const metal = night ? "#4a5f8e" : INK;
  return (
    <g transform={`translate(${x} ${GROUND + 6})`}>
      {night && <circle cy="-93" r="24" fill={LIT} opacity=".16" />}
      <path d="M-1.8 0v-82h3.6V0zM-5 0l2-12h6l2 12zM-7-82H7v3H-7z" fill={metal} />
      <path d="M-6-82l-3-18H9l-3 18z" fill={night ? LIT : "#fff3cf"} />
      <path d="M-11-100L0-110l11 10z" fill={metal} />
    </g>
  );
}

/** Decorative row of apartment buildings, repeated each side so it also fills very wide screens. */
export function Street({ night = false, className = "" }: { night?: boolean; className?: string }) {
  const id = `street-${useId()}`;
  return (
    <div aria-hidden="true" className={`pointer-events-none overflow-hidden ${className}`}>
      <svg
        viewBox={`${-WIDTH} 0 ${WIDTH * 3} ${GROUND + PAVEMENT}`}
        className="relative left-1/2 h-full w-auto max-w-none -translate-x-1/2"
      >
        <Windows id={id} night={night} />
        <g id={id}>
          <path
            d={SKYLINE.map(([x, w, h]) => `M${x} ${GROUND}v-${h}h${w}v${h}z`).join("")}
            fill={night ? "#152040" : "#b3d3ee"}
          />
          {BUILDINGS.map((building, index) => (
            <House key={building.x} {...{ building, index, id, night }} />
          ))}
          <rect y={GROUND} width={WIDTH} height="12" fill={night ? "#2d3f68" : "#dcd6cc"} />
          <path
            d={`M0 ${GROUND + 6}H${WIDTH}`}
            stroke={night ? "#22315a" : "#bdb5a8"}
            strokeWidth="12"
            strokeDasharray="1.5 58.5"
          />
          <rect y={GROUND + 12} width={WIDTH} height="8" fill={night ? "#0b1228" : INK} />
          {TREES.map((x) => (
            <Tree key={x} x={x} night={night} />
          ))}
          {LAMPS.map((x) => (
            <Lamp key={x} x={x} night={night} />
          ))}
        </g>
        <use href={`#${id}`} x={-WIDTH} />
        <use href={`#${id}`} x={WIDTH} />
      </svg>
    </div>
  );
}
