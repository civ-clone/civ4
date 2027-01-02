import ChanceOfSuccess from '@civ-clone/core-spaceship/Rules/ChanceOfSuccess';
import FlightTime from '@civ-clone/core-spaceship/Rules/FlightTime';
import FlightTurns from '@civ-clone/core-spaceship/Rules/FlightTurns';
import { Game } from '@civ-clone/core-game';
import Launchable from '@civ-clone/core-spaceship/Rules/Launchable';
/** When a ship can go, how long it takes, and how likely it is to arrive. */
export declare const getRules: ({
  turn,
}: Pick<Game, 'turn'>) => (
  | ChanceOfSuccess
  | FlightTime
  | FlightTurns
  | Launchable
)[];
export default getRules;
