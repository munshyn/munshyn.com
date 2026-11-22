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
  size: { x: 48, z: 44 },
  districts: {
    lab: { x0: 2, z0: 2, x1: 13, z1: 10 },
    tower: { x0: 20, z0: 2, x1: 28, z1: 10 },
    darkroom: { x0: 35, z0: 2, x1: 46, z1: 10 },
    builds: { x0: 0, z0: 14, x1: 14, z1: 29 },
    plaza: { x0: 19, z0: 14, x1: 29, z1: 23 },
    cafe: { x0: 35, z0: 14, x1: 47, z1: 24 },
    exchange: { x0: 0, z0: 31, x1: 14, z1: 41 },
    market: { x0: 15, z0: 24, x1: 48, z1: 38 },
    rooftop: { x0: 20, z0: 38, x1: 32, z1: 44 },
  },
  spawn: {
    rooftop: [26.5, 3, 41.5],
    market: [24.5, 0, 30.5],
    plaza: [24, 0, 19],
    exchange: [7, 0, 36],
    builds: [7, 0, 22],
    darkroom: [40, 0, 7],
    cafe: [41, 0, 19],
    lab: [7, 0, 7],
    // foot of the tower stairs, one block up
    tower: [24.5, 1, 9.5],
  },
  paths: [
    { x0: 23, z0: 10, x1: 26, z1: 14 }, // tower to plaza
    { x0: 14, z0: 17, x1: 19, z1: 20 }, // builds to plaza
    { x0: 29, z0: 17, x1: 35, z1: 20 }, // plaza to cafe
    { x0: 23, z0: 23, x1: 26, z1: 24 }, // plaza to market
    { x0: 6, z0: 10, x1: 9, z1: 14 }, // lab to builds
    { x0: 40, z0: 10, x1: 43, z1: 14 }, // darkroom to cafe
    { x0: 6, z0: 29, x1: 9, z1: 31 }, // builds to exchange
  ],
};

export const KILL_Y = -5;

/** Rooftop platform top height above the street. */
export const ROOFTOP_HEIGHT = 3;
/** Rooftop platform footprint (the crate stair sits between it and the market). */
export const ROOFTOP_DECK: Rect = { x0: 20, z0: 40, x1: 32, z1: 44 };
/** Crate stair up to the rooftop: h is the top height of the cell, 1-block rises. */
export const ROOFTOP_STAIRS: { x: number; z: number; h: number }[] = [
  { x: 27, z: 38, h: 1 },
  { x: 27, z: 39, h: 2 },
];
/** Signal Tower top platform height and footprint. */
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
