import { workingFor, workingIn } from '../../../buildings/lib/buildings';
import {
  citiesWith,
  isHolyCity,
  religionsIn,
  stateReligionOf,
} from '../../lib/religions';
import City from '@civ-clone/core-city/City';
import Effect from '@civ-clone/core-rule/Effect';
import { Game } from '@civ-clone/core-game';
import { Yield as YieldRule } from '@civ-clone/core-city/Rules/Yield';
import Yield from '@civ-clone/core-yield/Yield';
import { religionCalled } from '../../religionTable';
import { yieldsOf } from '../../../city/lib/yieldTypes';

/** What religion brings a city of culture, gold and the rest. */
export const getRules = (
  game: Pick<
    Game,
    'cities' | 'cityImprovements' | 'extension' | 'playerResearch'
  >
): YieldRule[] => [
  // Of the state's own, or of any where the state has none.
  new YieldRule(
    'civ4-religion:city/yield/religions',
    new Effect((city: City): Yield[] => {
      const state = stateReligionOf(city.player(), game);

      return religionsIn(city, game)
        .filter((known) => state === null || state === known)
        .flatMap((known) => [
          ...yieldsOf(known.entry.stateReligionCommerces, known.entry.key),
          ...(isHolyCity(city, known, game)
            ? yieldsOf(known.entry.holyCityCommerces, known.entry.key)
            : []),
        ]);
    })
  ),

  // A shrine has something of everywhere in the world that its religion is.
  new YieldRule(
    'civ4-religion:city/yield/shrines',
    new Effect((city: City): Yield[] =>
      workingIn(city, game).flatMap(({ building, entry }) => {
        if (entry.globalReligionCommerce === undefined) {
          return [];
        }

        const known = religionCalled(entry.globalReligionCommerce),
          cities = citiesWith(known, game);

        return yieldsOf(
          Object.fromEntries(
            Object.entries(known.entry.globalReligionCommerces).map(
              ([kind, amount]) => [kind, amount * cities]
            )
          ),
          building.name
        );
      })
    )
  ),

  // Some wonders add to each building of the state's religion.
  new YieldRule(
    'civ4-religion:city/yield/state-buildings',
    new Effect((city: City): Yield[] => {
      const state = stateReligionOf(city.player(), game),
        count =
          state === null
            ? 0
            : workingIn(city, game).filter(
                ({ entry }) => entry.religionType === state.entry.key
              ).length;

      return count === 0
        ? []
        : workingFor(city.player(), game).flatMap(({ building, entry }) =>
            yieldsOf(
              Object.fromEntries(
                Object.entries(entry.stateReligionCommerces ?? {}).map(
                  ([kind, amount]) => [kind, amount * count]
                )
              ),
              building.name
            )
          );
    })
  ),
];

export default getRules;
