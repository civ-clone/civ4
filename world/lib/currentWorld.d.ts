import { LandMassRegistry } from '@civ-clone/core-world/LandMassRegistry';
import World from '@civ-clone/core-world/World';
/** The world being played on: there is one, and the land masses are of it. `null` before it's made. */
export declare const currentWorld: (
  landMassRegistry: LandMassRegistry
) => World | null;
export default currentWorld;
