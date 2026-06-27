export const TILE_SIZE = 32;

export const TILE_TYPES = {
  floor: ".",
  wall: "#",
  boss: "B",
  hiding: "H",
  trap: "T",
  propSpawn: "P",
};

export const DUNGEON_MAP = [
  "########################",
  "#....P.....#......H....#",
  "#..####....#..####.....#",
  "#..#..#.......#..#..T..#",
  "#..#..#######.#..#.....#",
  "#..#..........#..###.###",
  "#..####..P....#........#",
  "#........#######.P.....#",
  "####.###.....T....####.#",
  "#....#...#####....#..#.#",
  "#.H..#...#BBB#....#..#.#",
  "#....#...#BBB#.......#.#",
  "#....#...#####..P....#.#",
  "#..T................H..#",
  "########################",
];

export const MAP_WIDTH_TILES = DUNGEON_MAP[0].length;
export const MAP_HEIGHT_TILES = DUNGEON_MAP.length;
export const MAP_WIDTH_WORLD = MAP_WIDTH_TILES * TILE_SIZE;
export const MAP_HEIGHT_WORLD = MAP_HEIGHT_TILES * TILE_SIZE;
