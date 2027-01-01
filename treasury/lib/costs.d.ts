import { Game } from '@civ-clone/core-game';
import { IncomePart } from '@civ-clone/core-treasury/Rules/Income';
import Player from '@civ-clone/core-player/Player';
/** What each thing a player pays for is called among what their treasury gains. */
export declare const CIVICS = 'civics',
  CITY_UPKEEP = 'upkeep',
  INFLATION = 'inflation',
  SUPPLY = 'supply',
  UNIT_UPKEEP = 'unit-upkeep';
/** By how many percent everything costs `player` more than it did, which goes up as the game goes on. */
export declare const inflationFor: (player: Player, game: Game) => number;
/** All that `player` pays a turn, each thing less than nothing. The barbarians pay for nothing, nor does anybody during Anarchy. */
export declare const costsOf: (player: Player, game: Game) => IncomePart[];
export default costsOf;
