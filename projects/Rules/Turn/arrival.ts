import { chanceOf, turnsLeft } from '../../lib/ship';
import Effect from '@civ-clone/core-rule/Effect';
import End from '@civ-clone/core-turn-based-game/Rules/End';
import { Game } from '@civ-clone/core-game';
import { High } from '@civ-clone/core-rule/Priorities';

/** A ship that's due may never arrive: the fewer casings it left with, the likelier that is. */
export const getRules = (
  game: Pick<Game, 'rng' | 'spaceships' | 'turn'>
): End[] => [
  new End(
    'civ4-projects:turn/end/lost-on-arrival',
    new High(),
    new Effect((): void =>
      game.spaceships
        .entries()
        .filter((spaceship) => turnsLeft(spaceship, game) === 0)
        .filter((spaceship) => game.rng() * 100 >= chanceOf(spaceship))
        .forEach((spaceship) => spaceship.lose())
    )
  ),
];

export default getRules;
