import { KnownReligion, religionTable } from '../religionTable';
import {
  foundedAs,
  influenceOf,
  religionsIn,
  stateReligionOf,
} from './religions';
import City from '@civ-clone/core-city/City';
import { Game } from '@civ-clone/core-game';
import { apart } from '../../world/lib/apart';
import { cityPressures } from '@civ-clone/core-religion/CityPressure';
import { currentWorld } from '../../world/lib/currentWorld';
import { defines } from '../../tables/defines';
import { furthestApart } from '../../treasury/lib/maintenance';
import { hasCivic } from '../../civics/lib/civics';
import { networkOf } from '../../network/lib/network';
import { settle } from '../../happiness/lib/settle';
import { workingIn } from '../../buildings/lib/buildings';

/** `known` comes to `city`, which has it from then on. */
export const giveReligion = (
  city: City,
  known: KnownReligion,
  game: Game
): void => {
  const founded = foundedAs(known, game);

  if (founded === null || religionsIn(city, game).includes(known)) {
    return;
  }

  // There's no more or less of it than that it's there.
  game.extension(cityPressures).add(city, founded, 1);
  settle(city, game);
  game.engine.emit('religion:spread', city, founded);
};

/** Whether `known` may come to `city`: under some civics only the state's own does. */
export const mayTakeHold = (
  city: City,
  known: KnownReligion,
  game: Pick<Game, 'extension'>
): boolean =>
  stateReligionOf(city.player(), game) === known ||
  !hasCivic(
    city.player(),
    ({ noNonStateReligionSpread }) => noNonStateReligionSpread,
    game
  );

/** Whether `city` and `other` trade by either one's ways. */
const areJoined = (city: City, other: City, game: Game): boolean =>
  [city.player(), other.player()].some((player) => {
    const group = networkOf(game).groupAt(player, city.tile());

    return (
      group !== null && group === networkOf(game).groupAt(player, other.tile())
    );
  });

/** How likely `known` is to come to `city` by itself this turn, out of a thousand: by the nearest it's spread from. */
export const spreadChance = (
  city: City,
  known: KnownReligion,
  game: Game
): number => {
  const world = currentWorld(game.landMasses);

  if (foundedAs(known, game) === null || world === null) {
    return 0;
  }

  return game.cities
    .filter((other) => other !== city && !other.destroyed())
    .map((other) => ({
      influence: influenceOf(
        other,
        known,
        workingIn(other, game).map(({ entry }) => entry),
        game
      ),
      other,
    }))
    .filter(
      ({ influence, other }) => influence > 0 && areJoined(city, other, game)
    )
    .reduce(
      (most, { influence, other }) =>
        Math.max(
          most,
          Math.floor(
            (influence * known.entry.spreadFactor) /
              Math.max(
                1,
                Math.floor(
                  (defines.RELIGION_SPREAD_DISTANCE_DIVISOR *
                    apart(city.tile(), other.tile()).distance) /
                    furthestApart(world)
                ) - 5
              )
          )
        ),
      0
    );
};

/** A turn in which a religion may come by itself to `city`: only to one that has none. */
export const mayComeTo = (city: City, game: Game): void => {
  if (religionsIn(city, game).length > 0) {
    return;
  }

  const known = religionTable.find(
    (each) =>
      foundedAs(each, game) !== null &&
      mayTakeHold(city, each, game) &&
      Math.floor(game.rng() * defines.RELIGION_SPREAD_RAND) <
        spreadChance(city, each, game)
  );

  if (known !== undefined) {
    giveReligion(city, known, game);
  }
};
