import City from '@civ-clone/core-city/City';
import { Game } from '@civ-clone/core-game';
/** How many of `city`'s people, in thousandths, would sooner be somebody else's, whose culture is felt there: more at war with them. */
export declare const cultureAnger: (
  city: City,
  game: Pick<Game, 'cities' | 'extension' | 'interactions' | 'units'>
) => number;
export default cultureAnger;
