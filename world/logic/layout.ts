import type { DistrictId } from './districts';

/** Axis-aligned rectangle on the ground plane, in world blocks. x1 and z1 are exclusive. */
export type Rect = { x0: number; z0: number; x1: number; z1: number };

/**
 * Ground plane is x/z, y is up. z grows toward the south (bottom of the mockup map):
 * tower in the north, plaza in the centre, rooftop at the bottom.
 */
export const TOWN: {
  size: { x: number; z: number };
  districts: Record<DistrictId, Rect>;
  spawn: Record<DistrictId, [number, number, number]>;
  paths: Rect[];
} = {
  size: { x: 48, z: 46 },
  districts: {
    lab: { x0: 2, z0: 2, x1: 13, z1: 10 },
    tower: { x0: 20, z0: 2, x1: 28, z1: 11 },
    darkroom: { x0: 35, z0: 2, x1: 46, z1: 10 },
    builds: { x0: 0, z0: 14, x1: 16, z1: 30 },
    plaza: { x0: 19, z0: 14, x1: 29, z1: 23 },
    cafe: { x0: 35, z0: 14, x1: 47, z1: 24 },
    exchange: { x0: 0, z0: 30, x1: 14, z1: 41 },
    market: { x0: 16, z0: 24, x1: 48, z1: 40 },
    rooftop: { x0: 20, z0: 40, x1: 32, z1: 46 },
  },
  spawn: {
    rooftop: [26.5, 3, 43.5],
    market: [28.5, 0, 32],
    plaza: [24, 0, 21],
    exchange: [7, 0, 36],
    builds: [15, 0, 22],
    darkroom: [40, 0, 7],
    cafe: [41, 0, 19],
    lab: [7, 0, 7],
    // tower forecourt, at the foot of the stairs
    tower: [24.5, 0, 10.5],
  },
  paths: [
    { x0: 23, z0: 11, x1: 26, z1: 14 }, // tower to plaza
    { x0: 16, z0: 17, x1: 19, z1: 20 }, // builds to plaza (3 wide)
    { x0: 29, z0: 17, x1: 35, z1: 20 }, // plaza to cafe
    { x0: 23, z0: 23, x1: 26, z1: 24 }, // plaza to market (meets the 2-wide aisle)
    { x0: 6, z0: 10, x1: 9, z1: 14 }, // lab to builds
    { x0: 40, z0: 10, x1: 43, z1: 14 }, // darkroom to cafe
  ],
};

export const KILL_Y = -5;

/** Rooftop building: solid except the crate stair and the deck. */
export const ROOFTOP_BODY: Rect = { x0: 20, z0: 40, x1: 32, z1: 46 };
/** Rooftop platform top height above the street. */
export const ROOFTOP_HEIGHT = 3;
export const ROOFTOP_DECK: Rect = { x0: 20, z0: 42, x1: 32, z1: 46 };
/** Crate stair up to the rooftop, two blocks wide: h is the top height of the cell, 1-block rises. */
export const ROOFTOP_STAIRS: { x: number; z: number; h: number }[] = [
  { x: 27, z: 40, h: 1 },
  { x: 28, z: 40, h: 1 },
  { x: 27, z: 41, h: 2 },
  { x: 28, z: 41, h: 2 },
];

/** Signal Tower building: solid except the steps and the deck (the forecourt is z 10 and up). */
export const TOWER_BODY: Rect = { x0: 20, z0: 2, x1: 28, z1: 10 };
export const TOWER_HEIGHT = 6;
export const TOWER_DECK: Rect = { x0: 20, z0: 2, x1: 28, z1: 5 };
/** Run of 1-block steps up the tower, south to north, finishing at the deck. */
export const TOWER_STEPS: { x: number; z: number; h: number }[] = [
  { x: 24, z: 9, h: 1 },
  { x: 24, z: 8, h: 2 },
  { x: 24, z: 7, h: 3 },
  { x: 24, z: 6, h: 4 },
  { x: 24, z: 5, h: 5 },
];
