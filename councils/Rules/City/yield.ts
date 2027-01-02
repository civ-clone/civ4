import City from '@civ-clone/core-city/City';
import { Yield as CityYield } from '@civ-clone/core-city/Rules/Yield';
import Effect from '@civ-clone/core-rule/Effect';
import { Game } from '@civ-clone/core-game';
import { Production } from '../../../world/Yields';
import Yield from '@civ-clone/core-yield/Yield';
import { councils } from '@civ-clone/base-council/Council';
import { isSitting } from '../../lib/sessions';
import { religionOf } from '../../lib/chamber';
import { religionsIn } from '../../../religion/lib/religions';
import { voteSources } from '../../../tables/voteSources';
import { workingIn } from '../../../buildings/lib/buildings';

/** What a council's religion has its own buildings make, for everybody who hasn't defied it. */
export const getRules = (game: Game): CityYield[] => [
  new CityYield(
    'civ4-councils:city/yield/religion',
    new Effect((city: City): Yield[] =>
      voteSources.flatMap(({ key, religionYields }): Yield[] => {
        if (religionYields === undefined) {
          return [];
        }

        const council = game
            .extension(councils)
            .entries()
            .find((council) => council.name() === key),
          religion = council ? religionOf(council) : null;

        if (
          !council ||
          religion === null ||
          !isSitting(council) ||
          council.isOutcast(city.player()) ||
          !religionsIn(city, game).includes(religion)
        ) {
          return [];
        }

        const count = workingIn(city, game).filter(
          ({ entry }) => entry.religionType === religion.entry.key
        ).length;

        return count === 0
          ? []
          : [new Production(count * religionYields.production, key)];
      })
    )
  ),
];

export default getRules;
