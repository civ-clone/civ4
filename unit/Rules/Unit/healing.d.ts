import { Game } from '@civ-clone/core-game';
import Moved from '@civ-clone/core-unit/Rules/Moved';
import TurnStart from '@civ-clone/core-player/Rules/TurnStart';
import Unit from '@civ-clone/core-unit/Unit';
type HealingGame = Pick<
  Game,
  | 'cities'
  | 'interactions'
  | 'landMasses'
  | 'rules'
  | 'tileImprovements'
  | 'unitImprovements'
  | 'units'
>;
/** How much `unit` heals in a turn it rests where it is: by whose land it is, its promotions, and the best medic by. */
export declare const healRate: (unit: Unit, game: HealingGame) => number;
/** A unit that did nothing last turn heals, and one that marches heals whatever it did. */
export declare const getRules: (game: HealingGame) => (Moved | TurnStart)[];
export default getRules;
