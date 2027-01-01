import { BuildCost } from '@civ-clone/core-city-build/Rules/BuildCost';
import BuildCostModifier from '@civ-clone/core-city-build/Rules/BuildCostModifier';
import { Game } from '@civ-clone/core-game';
/** What each building costs: as the table has it, and what the level gives a computer player off that. */
export declare const getRules: (
  game: Pick<Game, 'clients' | 'difficulty' | 'playerResearch'>
) => (BuildCost | BuildCostModifier)[];
export default getRules;
