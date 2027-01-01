import City from '@civ-clone/core-city/City';
import { Game } from '@civ-clone/core-game';
/**
 * What `city` itself adds to whoever defends it, in percent: its walls or its culture, whichever is the more, and what
 *  wonders add to all its player's. Guns take no notice of `walls`. In unrest it's no help.
 */
export declare const cityDefence: (
  city: City,
  walls: boolean,
  game: Pick<
    Game,
    'cities' | 'cityImprovements' | 'extension' | 'playerResearch'
  >
) => number;
export default cityDefence;
