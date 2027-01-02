import { Gold } from '../../../city/Yields';
import {
  Action,
  hasMovesLeft,
  isCurrentTile,
} from '@civ-clone/core-unit/Rules/Action';
import { employerOf, mayOpen, openingCost } from '../../lib/executives';
import Criterion from '@civ-clone/core-rule/Criterion';
import Effect from '@civ-clone/core-rule/Effect';
import { Game } from '@civ-clone/core-game';
import { OpenBranch } from '../../Actions/OpenBranch';
import Tile from '@civ-clone/core-world/Tile';
import Unit from '@civ-clone/core-unit/Unit';

/** An Executive in a city may open a branch of theirs there, if their player can pay for it. */
export const getRules = (game: Game): Action[] => [
  new Action(
    'civ4-corporations:unit/action/open-branch',
    isCurrentTile,
    hasMovesLeft,
    new Criterion((unit: Unit): boolean => employerOf(unit) !== null),
    new Criterion((unit: Unit, to: Tile): boolean => {
      const city = game.cities.getByTile(to);

      return (
        city !== null &&
        mayOpen(unit, city, game) &&
        game.playerTreasuries.getByPlayerAndType(unit.player(), Gold).value() >=
          openingCost(unit.player(), city, employerOf(unit)!, game)
      );
    }),
    new Effect(
      (unit: Unit, to: Tile, from: Tile = unit.tile()): OpenBranch =>
        new OpenBranch(from, to, unit, game.cities.getByTile(to)!, game)
    )
  ),
];

export default getRules;
