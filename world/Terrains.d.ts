import { Land, Water } from '@civ-clone/core-terrain/Types';
export { Desert } from '@civ-clone/base-terrain-desert/Desert';
export { Grassland } from '@civ-clone/base-terrain-grassland/Grassland';
export { Mountains } from '@civ-clone/base-terrain-mountains/Mountains';
export { Ocean } from '@civ-clone/base-terrain-ocean/Ocean';
export { Plains } from '@civ-clone/base-terrain-plains/Plains';
export { Tundra } from '@civ-clone/base-terrain-tundra/Tundra';
/** Water beside the land, and a lake's. */
export declare class Coast extends Water {}
/** Land under ice. */
export declare class Ice extends Land {}
