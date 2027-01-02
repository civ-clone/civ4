import { Game } from '@civ-clone/core-game';
import { GreatPeopleChoice } from '@civ-clone/base-unit-action-great-person/goldenAge';
import Unit from '@civ-clone/core-unit/Unit';
import SpokenFor from '../Rules/SpokenFor';
import { apart } from '../../world/lib/apart';

/** A golden age takes great people who are each of a different kind, wherever they are: the nearest to `unit` of those its player has who aren't spoken for. */
export const choose =
  (game: Pick<Game, 'rules' | 'units'>): GreatPeopleChoice =>
  (unit, requirement, uses) => {
    const chosen = new Map<Function, Unit>([[unit.constructor, unit]]),
      others = [...game.units.getByPlayer(unit.player())].filter(
        (other) =>
          other !== unit &&
          other.constructor !== unit.constructor &&
          !other.destroyed() &&
          uses(other)
      );

    // Before anybody's asked what else they have to do.
    if (
      new Set(others.map((other) => other.constructor)).size <
      requirement - 1
    ) {
      return null;
    }

    others
      .map((other) => ({
        other,
        distance: apart(unit.tile(), other.tile()).distance,
      }))
      .sort((a, b) => a.distance - b.distance)
      .forEach(({ other }) => {
        if (
          chosen.size < requirement &&
          !chosen.has(other.constructor) &&
          !game.rules.process(SpokenFor, other).includes(true)
        ) {
          chosen.set(other.constructor, other);
        }
      });

    return chosen.size < requirement ? null : [...chosen.values()];
  };

export default choose;
