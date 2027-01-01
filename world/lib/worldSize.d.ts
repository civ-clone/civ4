import { WorldEntry } from '../../tables/worlds';
import { LandMassRegistry } from '@civ-clone/core-world/LandMassRegistry';
/** How many tiles each step of a world's `gridWidth` and `gridHeight` is, across and down. */
export declare const TILES_TO_A_STEP = 4;
/** The size nearest a world of `tiles` tiles, by the ratio between them, as a world here can be any size. */
export declare const nearestSize: (tiles: number) => WorldEntry;
/** What the size of the world sets, for the one being played on: Standard's, before there is one. */
export declare const worldSizeOf: (
  landMassRegistry: LandMassRegistry
) => WorldEntry;
export default worldSizeOf;
