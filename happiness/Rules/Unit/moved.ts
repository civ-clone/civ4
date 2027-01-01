import Action from '@civ-clone/core-unit/Action';
import Criterion from '@civ-clone/core-rule/Criterion';
import Effect from '@civ-clone/core-rule/Effect';
import { Game } from '@civ-clone/core-game';
import { Low } from '@civ-clone/core-rule/Priorities';
import Moved from '@civ-clone/core-unit/Rules/Moved';
import Unit from '@civ-clone/core-unit/Unit';
import { settle } from '../../lib/settle';
import { unitEntry } from '../../../unit/unitTable';

/** A city is easier once there's somebody to guard it, and the less so as the last of them leaves. */
export const getRules = (game: Game): Moved[] => [
  new Moved(
    'civ4-happiness:unit/moved/garrison',
    new Low(),
    new Criterion(
      (unit: Unit): boolean => unitEntry(unit)?.militaryHappiness === true
    ),
    new Effect((unit: Unit, action: Action): void =>
      [action.from(), action.to()].forEach((tile) => {
        const city = game.cities.getByTile(tile);

        if (city?.player() === unit.player()) {
          settle(city, game);
        }
      })
    )
  ),
];

export default getRules;
