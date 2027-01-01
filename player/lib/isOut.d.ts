import City from '@civ-clone/core-city/City';
import { Game } from '@civ-clone/core-game';
import Player from '@civ-clone/core-player/Player';
import Unit from '@civ-clone/core-unit/Unit';
/**
 * Whether `player` is out of the game now that they've lost `leaving`. Whoever loses their last city is, whatever units
 *  they have. Somebody who hasn't founded their first is in it for as long as they have any unit at all.
 */
export declare const isOut: (
  player: Player,
  leaving: City | Unit,
  { cities, units }: Pick<Game, 'cities' | 'units'>
) => boolean;
export default isOut;
