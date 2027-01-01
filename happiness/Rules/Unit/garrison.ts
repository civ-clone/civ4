import Action from '@civ-clone/core-unit/Action';
import Created from '@civ-clone/core-unit/Rules/Created';
import Criterion from '@civ-clone/core-rule/Criterion';
import Destroyed from '@civ-clone/core-unit/Rules/Destroyed';
import Effect from '@civ-clone/core-rule/Effect';
import { Game } from '@civ-clone/core-game';
import { Low } from '@civ-clone/core-rule/Priorities';
import Moved from '@civ-clone/core-unit/Rules/Moved';
import Tile from '@civ-clone/core-world/Tile';
import Unit from '@civ-clone/core-unit/Unit';
import { settle } from '../../lib/settle';
import { unitEntry } from '../../../unit/unitTable';

/** A city is easier once there's somebody to guard it, and the less so as the last of them leaves or is lost. */
export const getRules = (game: Game): (Created | Destroyed | Moved)[] => {
  const guards = new Criterion(
      (unit: Unit): boolean => unitEntry(unit)?.militaryHappiness === true
    ),
    tell = (unit: Unit, ...tiles: Tile[]): void =>
      tiles.forEach((tile) => {
        const city = game.cities.getByTile(tile);

        if (city?.player() === unit.player() && !city.destroyed()) {
          settle(city, game);
        }
      }),
    here = new Effect((unit: Unit): void => tell(unit, unit.tile()));

  return [
    new Created(
      'civ4-happiness:unit/created/garrison',
      new Low(),
      guards,
      here
    ),
    new Destroyed(
      'civ4-happiness:unit/destroyed/garrison',
      new Low(),
      guards,
      here
    ),
    new Moved(
      'civ4-happiness:unit/moved/garrison',
      new Low(),
      guards,
      new Effect((unit: Unit, action: Action): void =>
        tell(unit, action.from(), action.to())
      )
    ),
  ];
};

export default getRules;
