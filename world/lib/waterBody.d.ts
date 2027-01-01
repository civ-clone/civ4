import Tile from '@civ-clone/core-world/Tile';
/** All the water that `tile` is part of, or none for land. */
export declare const waterBodyOf: (tile: Tile) => ReadonlySet<Tile>;
/** Each stretch of water beside `tile`. */
export declare const watersBy: (tile: Tile) => ReadonlySet<Tile>[];
export default waterBodyOf;
