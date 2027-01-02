import {
  branchesOf,
  corporationsIn,
  isActiveIn,
  madeIn,
} from '../../lib/corporations';
import City from '@civ-clone/core-city/City';
import Effect from '@civ-clone/core-rule/Effect';
import { Game } from '@civ-clone/core-game';
import Yield from '@civ-clone/core-yield/Yield';
import YieldRule from '@civ-clone/core-city/Rules/Yield';
import { corporationCalled } from '../../corporationTable';
import { workingIn } from '../../../buildings/lib/buildings';
import { yieldsOf } from '../../../city/lib/yieldTypes';

/** What corporations bring a city: what their branches make of its resources, and what they're paid where they're run from. */
export const getRules = (game: Game): YieldRule[] => [
  new YieldRule(
    'civ4-corporations:city/yield/branches',
    new Effect((city: City): Yield[] =>
      corporationsIn(city, game)
        .filter((corporation) => isActiveIn(city, corporation, game))
        .flatMap((corporation) =>
          yieldsOf(madeIn(city, corporation, game), corporation.key)
        )
    )
  ),

  new YieldRule(
    'civ4-corporations:city/yield/headquarters',
    new Effect((city: City): Yield[] =>
      workingIn(city, game).flatMap(({ building, entry }) => {
        if (entry.globalCorporationCommerce === undefined) {
          return [];
        }

        const corporation = corporationCalled(entry.globalCorporationCommerce),
          branches = branchesOf(corporation, game);

        return yieldsOf(
          Object.fromEntries(
            Object.entries(corporation.headquarterCommerces).map(
              ([kind, amount]) => [kind, amount * branches]
            )
          ),
          building.name
        );
      })
    )
  ),
];

export default getRules;
