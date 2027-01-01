import Tile from '@civ-clone/core-world/Tile';
/** Whether `tile` is by a stretch of water of at least `size` tiles: a sea's, unless it's said. */
export declare const isByWater: (tile: Tile, size?: number) => boolean;
export default isByWater;
