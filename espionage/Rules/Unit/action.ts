import {
  Action,
  hasMovesLeft,
  isCurrentTile,
} from '@civ-clone/core-unit/Rules/Action';
import { infiltrationOf, isSpy, offersFor } from '../../lib/spies';
import { CarryOutMission } from '../../Actions/CarryOutMission';
import Criterion from '@civ-clone/core-rule/Criterion';
import Effect from '@civ-clone/core-rule/Effect';
import { Game } from '@civ-clone/core-game';
import { Infiltrate } from '../../Actions/Infiltrate';
import Tile from '@civ-clone/core-world/Tile';
import Unit from '@civ-clone/core-unit/Unit';

/** What a spy, or a Great Spy, can do on somebody else's land. */
export const getRules = (game: Game): Action[] => [
  new Action(
    'civ4-espionage:unit/action/carry-out-mission',
    isCurrentTile,
    hasMovesLeft,
    new Criterion(isSpy),
    new Criterion((unit: Unit): boolean => offersFor(unit, game).length > 0),
    new Effect(
      (unit: Unit, to: Tile, from: Tile = unit.tile()): CarryOutMission =>
        new CarryOutMission(from, to, unit, offersFor(unit, game), game)
    )
  ),
  new Action(
    'civ4-espionage:unit/action/infiltrate',
    isCurrentTile,
    hasMovesLeft,
    new Criterion((unit: Unit): boolean => infiltrationOf(unit, game) > 0),
    new Effect(
      (unit: Unit, to: Tile, from: Tile = unit.tile()): Infiltrate =>
        new Infiltrate(from, to, unit, game)
    )
  ),
];

export default getRules;
