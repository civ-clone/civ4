import CityTileYield from '@civ-clone/core-city/Rules/CityTileYield';
import YieldModifier from '@civ-clone/core-world/Rules/YieldModifier';
/** What a Financial leader makes of a tile that's worth something already, by itself or with what its city's buildings add. */
export declare const getRules: () => (CityTileYield | YieldModifier)[];
export default getRules;
