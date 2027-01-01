import {
  emitHutDiscovered,
  removeHut,
} from '@civ-clone/base-goody-hut/lib/entering';
import Discovered from '@civ-clone/core-goody-hut/Rules/Discovered';
import Effect from '@civ-clone/core-rule/Effect';
import { Game } from '@civ-clone/core-game';
import GoodyHut from '@civ-clone/core-goody-hut/GoodyHut';
import Unit from '@civ-clone/core-unit/Unit';
import { levelOf } from '../../../difficulty/level';
import { outcomeOf } from './action';

/** How many times something else is drawn in place of what can't be had. After that, there's nothing there. */
const TRIES = 10;

/** What comes of a village is drawn from what its finder's own level has in them, as often as each is there. */
export const getRules = (
  game: Pick<Game, 'clients' | 'difficulty' | 'engine' | 'goodyHuts' | 'rng'>
): Discovered[] => [
  new Discovered(
    'civ4-villages:goody-hut/discovered/gone',
    new Effect(removeHut(game.goodyHuts))
  ),
  new Discovered(
    'civ4-villages:goody-hut/discovered/outcome',
    new Effect((goodyHut: GoodyHut, unit: Unit): void => {
      const { goodies } = levelOf(unit.player(), game.difficulty, game.clients),
        offered = goodyHut.actions(unit);

      for (let tries = 0; tries < TRIES; tries++) {
        const drawn = goodies[Math.floor(goodies.length * game.rng())],
          action = offered.find((action) => outcomeOf(action) === drawn);

        if (action !== undefined) {
          goodyHut.action(action);

          return;
        }
      }
    })
  ),
  new Discovered(
    'civ4-villages:goody-hut/discovered/told',
    new Effect(emitHutDiscovered(game.engine))
  ),
];

export default getRules;
