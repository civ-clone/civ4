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
import { knownBuilding } from '../../../buildings/buildingTable';
import { religionCalled } from '../../religionTable';
import { timesOver } from '../../../culture/lib/age';
import { yieldsOf } from '../../../city/lib/yieldTypes';

/** What religion brings a city of culture, gold and the rest. */
export const getRules = (
  game: Pick<
    Game,
    'cities' | 'cityImprovements' | 'extension' | 'playerResearch' | 'year'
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
        known = new Set(workingIn(city, game)),
        buildings =
          state === null
            ? []
            : game.cityImprovements.getByCity(city).filter((building) => {
                const own = knownBuilding(building);

                return (
                  own !== null &&
                  known.has(own) &&
                  own.entry.religionType === state.entry.key
                );
              }),
        count = buildings.length,
        // Culture is as much again from those that are old.
        timesOfCulture = buildings.reduce(
          (total, building) => total + timesOver(building, city, game),
          0
        );

      return count === 0
        ? []
        : workingFor(city.player(), game).flatMap(({ building, entry }) =>
            yieldsOf(
              Object.fromEntries(
                Object.entries(entry.stateReligionCommerces ?? {}).map(
                  ([kind, amount]) => [
                    kind,
                    amount * (kind === 'culture' ? timesOfCulture : count),
                  ]
                )
              ),
              building.name
            )
          );
    })
  ),
];

export default getRules;
