import {
  BattleFought,
  Retreated,
  Unopposed,
} from '@civ-clone/base-unit-action-attack/Attack';
import { StepGame } from '../../lib/stepCost';
import Captured from '@civ-clone/core-city/Rules/Captured';
import City from '@civ-clone/core-city/City';
import { CountedGame } from '@civ-clone/base-unit-orders/countedEachTurn';
import Destroyed from '@civ-clone/core-unit/Rules/Destroyed';
import { Game } from '@civ-clone/core-game';
import { CityBombarded } from '../../BombardCity';
import Moved from '@civ-clone/core-unit/Rules/Moved';
import Unit from '@civ-clone/core-unit/Unit';
/** Whether `unit` may attack again this turn: once is all but a few have. What moves it has left, it may still make. */
export declare const mayAttackAgain: (
  unit: Unit,
  game: CountedGame & Pick<Game, 'unitImprovements'>
) => boolean;
/** Whether `unit` can wear down `city`: it has the guns for it, has yet to attack this turn, and there's something left to wear. */
export declare const canBombard: (
  unit: Unit,
  city: City,
  game: Game
) => boolean;
/** What comes of an attack: what it costs, and the winner of a tile's last battle going in. */
export declare const getRules: (
  game: Game & StepGame
) => (
  | CityBombarded
  | BattleFought
  | Captured
  | Destroyed
  | Moved
  | Retreated
  | Unopposed
)[];
export default getRules;
