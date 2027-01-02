import City from '@civ-clone/core-city/City';
import { CorporationEntry } from '../../tables/corporations';
import { Game } from '@civ-clone/core-game';
/** Whether `corporation` could be founded in `city`: once in a game, and not where one it's a rival of is run from. */
export declare const mayBeFoundedIn: (
  city: City,
  corporation: CorporationEntry,
  game: Game
) => boolean;
/** `corporation` is founded in `city`, if it hasn't been anywhere, and has its first branch there. */
export declare const foundCorporation: (
  city: City,
  corporation: CorporationEntry,
  game: Game
) => void;
export default foundCorporation;
