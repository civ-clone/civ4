import { HAPPY_TURNS, HELD_UNTIL, fortuneOf, fortunes } from '../../Fortune';
import { askAbout, mayHappen } from '../../lib/happen';
import Criterion from '@civ-clone/core-rule/Criterion';
import Effect from '@civ-clone/core-rule/Effect';
import { Game } from '@civ-clone/core-game';
import { Low } from '@civ-clone/core-rule/Priorities';
import Player from '@civ-clone/core-player/Player';
import Priority from '@civ-clone/core-rule/Priority';
import TurnStart from '@civ-clone/core-player/Rules/TurnStart';
import { isComputer } from '../../../diplomacy/lib/isComputer';
import { settle } from '../../../happiness/lib/settle';

const after = (steps: number): Priority =>
  new Priority(new Low().value() + steps);

export const getRules = (game: Game): TurnStart[] => [
  // What was only for a while wears off.
  new TurnStart(
    'civ4-events:player/turn-start/pass',
    after(1),
    new Effect((player: Player): void => {
      const marks = game.extension(fortunes);

      game.cities.getByPlayer(player).forEach((city): void => {
        if (fortuneOf(city, HAPPY_TURNS, game) > 0) {
          marks.add(city, HAPPY_TURNS, -1);
          settle(city, game);
        }
      });
      game.units.getByPlayer(player).forEach((unit): void => {
        const until = fortuneOf(unit, HELD_UNTIL, game);

        if (until > game.turn.value()) {
          unit.moves().set(0);
        } else if (until > 0) {
          marks.forget(unit);
        }
      });
    })
  ),

  new TurnStart(
    'civ4-events:player/turn-start/happen',
    after(2),
    new Effect((player: Player): void => mayHappen(player, game))
  ),

  new TurnStart(
    'civ4-events:player/turn-start/ask',
    // Once they've heard from whoever else has something to say.
    after(4),
    new Criterion((player: Player): boolean => !isComputer(player, game)),
    new Effect((player: Player): void => {
      askAbout(player, game).catch(console.error);
    })
  ),
];

export default getRules;
