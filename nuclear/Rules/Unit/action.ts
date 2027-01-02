import { Action, hasMovesLeft } from '@civ-clone/core-unit/Rules/Action';
import Criterion from '@civ-clone/core-rule/Criterion';
import Effect from '@civ-clone/core-rule/Effect';
import { Game } from '@civ-clone/core-game';
import NuclearAttack from '@civ-clone/base-unit-action-nuclear-attack/NuclearAttack';
import Tile from '@civ-clone/core-world/Tile';
import Unit from '@civ-clone/core-unit/Unit';
import { mayStrike } from '../../lib/weapons';

/** A nuclear weapon is sent from wherever it's kept. */
export const getRules = (game: Game): Action[] => [
  new Action(
    'civ4-nuclear:unit/action/nuclear-attack',
    hasMovesLeft,
    new Criterion((unit: Unit, to: Tile): boolean => mayStrike(unit, to, game)),
    new Effect(
      (unit: Unit, to: Tile, from: Tile = unit.tile()) =>
        new NuclearAttack(from, to, unit, game.rules)
    )
  ),
];

export default getRules;
