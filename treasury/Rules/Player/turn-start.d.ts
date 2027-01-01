import City from '@civ-clone/core-city/City';
import { Game } from '@civ-clone/core-game';
import TurnStart from '@civ-clone/core-player/Rules/TurnStart';
import Yield from '@civ-clone/core-yield/Yield';
/** What `cities` make of each of `YieldTypes` between them: the hundredths are added up, and only what's left at the end is lost. */
export declare const totalsOf: (
  cities: City[],
  ...YieldTypes: (typeof Yield)[]
) => number[];
/** Before the cities grow and build, and after what research costs is worked out (`civ4-science`'s own turn start). */
export declare const getRules: ({
  cities,
  playerResearch,
  playerTreasuries,
}: Pick<Game, 'cities' | 'playerResearch' | 'playerTreasuries'>) => TurnStart[];
export default getRules;
