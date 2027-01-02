import City from '@civ-clone/core-city/City';
import { Game } from '@civ-clone/core-game';
import World from '@civ-clone/core-world/World';
/** The furthest apart two tiles of `world` can be, as `apart` counts it. */
export declare const furthestApart: (world: World) => number;
/** In percent, how much of what `city` would cost by itself it does, for what's been built there. */
export declare const maintenancePercent: (city: City, game: Game) => number;
/** What `city` costs its player a turn, in hundredths of a gold: nothing while it does nothing, or is celebrating. */
export declare const maintenanceOf: (city: City, game: Game) => number;
export default maintenanceOf;
