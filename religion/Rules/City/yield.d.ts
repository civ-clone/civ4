import { Game } from '@civ-clone/core-game';
import { Yield as YieldRule } from '@civ-clone/core-city/Rules/Yield';
/** What religion brings a city of culture, gold and the rest. */
export declare const getRules: (
  game: Pick<
    Game,
    'cities' | 'cityImprovements' | 'extension' | 'playerResearch' | 'year'
  >
) => YieldRule[];
export default getRules;
