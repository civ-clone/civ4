import {
  Action,
  hasMovesLeft,
  isCurrentTile,
} from '@civ-clone/core-unit/Rules/Action';
import { mayTakeHold, giveReligion } from '../../lib/spread';
import { foundedAs, religionsIn } from '../../lib/religions';
import { knownReligion, religionTable } from '../../religionTable';
import City from '@civ-clone/core-city/City';
import Criterion from '@civ-clone/core-rule/Criterion';
import Effect from '@civ-clone/core-rule/Effect';
import FoundedReligion from '@civ-clone/core-religion/FoundedReligion';
import { Game } from '@civ-clone/core-game';
import Spread from '@civ-clone/core-religion/Rules/Spread';
import SpreadReligion from '@civ-clone/core-religion/SpreadReligion';
import Tile from '@civ-clone/core-world/Tile';
import Unit from '@civ-clone/core-unit/Unit';
import { unitEntry } from '../../../unit/unitTable';

/** How likely a Missionary of `chance` is to have a religion take hold in `city`, in a hundred: less among strangers, and the more others are there. */
export const missionChance = (
  unit: Unit,
  city: City,
  chance: number,
  game: Pick<Game, 'extension'>
): number => {
  const own = city.player() === unit.player() ? chance : Math.floor(chance / 2),
    all = religionTable.length;

  return (
    own +
    Math.floor(((all - religionsIn(city, game).length) * (100 - own)) / all)
  );
};

export const getRules = (game: Game): (Action | Spread)[] => [
  ...religionTable.map(
    (known) =>
      new Action(
        `civ4-religion:unit/action/spread/${known.entry.key}`,
        isCurrentTile,
        hasMovesLeft,
        new Criterion(
          (unit: Unit): boolean =>
            (unitEntry(unit)?.religionSpreads?.[known.entry.key] ?? 0) > 0 &&
            foundedAs(known, game) !== null
        ),
        new Criterion((unit: Unit, to: Tile): boolean => {
          const city = game.cities.getByTile(to);

          return (
            city !== null &&
            !religionsIn(city, game).includes(known) &&
            // A player's own may take whatever they like to them.
            (city.player() === unit.player() || mayTakeHold(city, known, game))
          );
        }),
        new Effect(
          (unit: Unit, to: Tile, from: Tile = unit.tile()): SpreadReligion =>
            new SpreadReligion(
              from,
              to,
              unit,
              game.cities.getByTile(to)!,
              foundedAs(known, game)!,
              game.rules
            )
        )
      )
  ),

  // It may come to nothing, and the Missionary is spent either way.
  new Spread(
    'civ4-religion:unit/spread',
    new Effect((unit: Unit, city: City, religion: FoundedReligion): void => {
      const known = knownReligion(religion.religion());

      if (known === null) {
        return;
      }

      const succeeds =
        Math.floor(game.rng() * 100) <
        missionChance(
          unit,
          city,
          unitEntry(unit)?.religionSpreads?.[known.entry.key] ?? 0,
          game
        );

      if (succeeds) {
        giveReligion(city, known, game);
      }

      game.engine.emit('religion:mission', unit, city, religion, succeeds);
      unit.destroy();
    })
  ),
];

export default getRules;
