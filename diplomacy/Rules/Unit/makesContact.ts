import Criterion from '@civ-clone/core-rule/Criterion';
import Effect from '@civ-clone/core-rule/Effect';
import { Game } from '@civ-clone/core-game';
import MakesContact from '@civ-clone/library-diplomacy/Rules/Unit/MakesContact';
import Player from '@civ-clone/core-player/Player';
import Unit from '@civ-clone/core-unit/Unit';
import { apart } from '../../../world/lib/apart';
import { defines } from '../../../tables/defines';
import { hidesNationality } from '../../../unit/lib/territory';
import { holderOf } from '@civ-clone/core-territory/TileOwner';
import { isSeenBy } from '@civ-clone/base-unit-seen/lib/seen';

/** As far as any unit sees: one with each promotion that helps, from a hill. */
const FURTHEST = 4;

/**
 * A unit meets whoever's land it can see, and whoever can see it: from their own land, or from any unit of theirs, if
 *  it isn't hidden from them.
 */
export const getRules = (
  game: Pick<Game, 'rules' | 'units'>
): MakesContact[] => [
  new MakesContact(
    'civ4-diplomacy:unit/makes-contact',
    // Nobody can tell whose one without a flag is.
    new Criterion((unit: Unit): boolean => !hidesNationality(unit)),
    new Effect((unit: Unit): Player[] => {
      const tile = unit.tile(),
        sight = unit.visibility().value(),
        around = tile.getSurroundingArea(FURTHEST).entries(),
        found = new Set<Player>();

      around.forEach((other): void => {
        const { across } = apart(tile, other),
          holder = holderOf(other);

        if (
          holder !== null &&
          (across <= sight ||
            (across <= defines.PLOT_VISIBILITY_RANGE &&
              isSeenBy(unit, holder, game.rules)))
        ) {
          found.add(holder);
        }

        game.units
          .getByTile(other)
          .filter(
            (by) =>
              by.player() !== unit.player() &&
              !found.has(by.player()) &&
              !hidesNationality(by) &&
              across <= by.visibility().value() &&
              isSeenBy(unit, by.player(), game.rules)
          )
          .forEach((by) => found.add(by.player()));
      });

      found.delete(unit.player());

      return [...found];
    })
  ),
];

export default getRules;
