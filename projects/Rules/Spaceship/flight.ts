import { canFly, chanceOf, flightTurns } from '../../lib/ship';
import ChanceOfSuccess from '@civ-clone/core-spaceship/Rules/ChanceOfSuccess';
import Effect from '@civ-clone/core-rule/Effect';
import FlightTime from '@civ-clone/core-spaceship/Rules/FlightTime';
import FlightTurns from '@civ-clone/core-spaceship/Rules/FlightTurns';
import { Game } from '@civ-clone/core-game';
import Launchable from '@civ-clone/core-spaceship/Rules/Launchable';
import Spaceship from '@civ-clone/core-spaceship/Spaceship';
import { yearOf } from '../../../game-year/lib/calendar';

/** When a ship can go, how long it takes, and how likely it is to arrive. */
export const getRules = ({
  turn,
}: Pick<Game, 'turn'>): (
  | ChanceOfSuccess
  | FlightTime
  | FlightTurns
  | Launchable
)[] => [
  new Launchable(
    'civ4-projects:spaceship/launchable',
    new Effect((spaceship: Spaceship): boolean => canFly(spaceship))
  ),
  new ChanceOfSuccess(
    'civ4-projects:spaceship/chance-of-success',
    new Effect((spaceship: Spaceship): number => chanceOf(spaceship) / 100)
  ),
  new FlightTurns(
    'civ4-projects:spaceship/flight-turns',
    // The end of the turn it leaves in is the first of them.
    new Effect((spaceship: Spaceship): number => flightTurns(spaceship) - 1)
  ),
  // The same, in years from when it left, or would if it left now.
  new FlightTime(
    'civ4-projects:spaceship/flight-time',
    new Effect((spaceship: Spaceship): number => {
      const launched = spaceship.launched(),
        from = launched === false ? turn.value() : launched;

      return yearOf(from + flightTurns(spaceship)) - yearOf(from);
    })
  ),
];

export default getRules;
