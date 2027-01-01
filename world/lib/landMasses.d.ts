import { LandMassRegistry } from '@civ-clone/core-world/LandMassRegistry';
import Tile from '@civ-clone/core-world/Tile';
import World from '@civ-clone/core-world/World';
/** Each stretch of `world`'s land and each of its water, whichever way its tiles touch. */
export declare const bodiesOf: (world: World) => Set<Tile>[];
/** Each stretch of `world`'s land. */
export declare const landMassesOf: (world: World) => Set<Tile>[];
/** Works out `world`'s land masses again, as they were before its lakes were filled and others added. */
export declare const surveyLand: (
  world: World,
  landMassRegistry: LandMassRegistry
) => void;
export default surveyLand;
