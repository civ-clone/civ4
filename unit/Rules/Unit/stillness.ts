import { forgetStillness, stillSince } from '../../lib/stillness';
import Action from '@civ-clone/core-unit/Action';
import Created from '@civ-clone/core-unit/Rules/Created';
import Criterion from '@civ-clone/core-rule/Criterion';
import Destroyed from '@civ-clone/core-unit/Rules/Destroyed';
import Effect from '@civ-clone/core-rule/Effect';
import { Game } from '@civ-clone/core-game';
import Moved from '@civ-clone/core-unit/Rules/Moved';
import { isExertion } from '../../lib/moves';
import Unit from '@civ-clone/core-unit/Unit';

/** A unit digs in a little more each turn it does nothing, whether or not it was told to. */
export const getRules = (
  game: Pick<Game, 'strategyNotes' | 'turn'>
): (Created | Destroyed | Moved)[] => [
  new Created(
    'civ4-unit:unit/created/still',
    new Effect((unit: Unit): void => stillSince(unit, game.turn.value(), game))
  ),
  new Moved(
    'civ4-unit:unit/moved/still',
    // Digging in is no move, though it's told of as one.
    new Criterion((unit: Unit, action: Action): boolean => isExertion(action)),
    // Not before the turn after this one begins.
    new Effect((unit: Unit): void =>
      stillSince(unit, game.turn.value() + 1, game)
    )
  ),
  new Destroyed(
    'civ4-unit:unit/destroyed/still',
    new Effect((unit: Unit): void => forgetStillness(unit, game))
  ),
];

export default getRules;
