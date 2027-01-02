import City from '@civ-clone/core-city/City';
import { Game } from '@civ-clone/core-game';
type DefenceGame = Pick<
  Game,
  'cities' | 'cityImprovements' | 'extension' | 'playerResearch'
>;
/** What `city` itself adds to whoever defends it, in percent, as worn down as it is. In unrest it's no help. */
export declare const cityDefence: (
  city: City,
  walls: boolean,
  game: DefenceGame
) => number;
/** Wears `city`'s defences down by `amount` of what they'd add, less what its walls save of that unless the shells go over them. */
export declare const batter: (
  city: City,
  amount: number,
  overWalls: boolean,
  game: DefenceGame
) => void;
export default cityDefence;
