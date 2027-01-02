import BuildingHeld from '@civ-clone/core-city-build/Rules/BuildingHeld';
import { Game } from '@civ-clone/core-game';
/** What's paid for and waiting is told of, but not wealth, research or culture: nothing holds those up, they go on for good. */
export declare const getRules: ({
  engine,
}: Pick<Game, 'engine'>) => BuildingHeld[];
export default getRules;
