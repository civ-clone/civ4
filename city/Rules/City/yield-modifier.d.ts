import { Game } from '@civ-clone/core-game';
import YieldModifier from '@civ-clone/core-city/Rules/YieldModifier';
/** What a city's buildings add to what it makes: to its production, and to each thing its commerce has been shared out to. */
export declare const getRules: (
  game: Pick<Game, 'cityBuilds' | 'cityImprovements' | 'playerResearch'>
) => YieldModifier[];
export default getRules;
