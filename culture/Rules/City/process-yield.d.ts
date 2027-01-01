import { BordersGame } from '../../lib/borders';
import { Game } from '@civ-clone/core-game';
import ProcessYield from '@civ-clone/core-city/Rules/ProcessYield';
/** A city's culture is felt about it as its food is brought in, once its own share is gathered (`base-yield-culture`). */
export declare const getRules: (
  game: BordersGame & Pick<Game, 'cityBuilds'>
) => ProcessYield[];
export default getRules;
