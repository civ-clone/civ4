import { Game } from '@civ-clone/core-game';
import YieldRule from '@civ-clone/core-city/Rules/Yield';
/** What the yield of production in hand is called among a city's. */
export declare const SPARE = 'spare';
/** What a city makes before anything multiplies it. */
export declare const getRules: (
  game: Pick<
    Game,
    | 'cities'
    | 'cityImprovements'
    | 'extension'
    | 'playerResearch'
    | 'specialists'
  >
) => YieldRule[];
export default getRules;
