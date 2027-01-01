import { BordersGame, spreadCulture } from '../../lib/borders';
import { Culture, Food } from '../../../city/Yields';
import { cultureLevels } from '../../../tables/cultureLevels';
import { cultureOf, levelFor, levelOf } from '../../lib/cityCulture';
import { Game } from '@civ-clone/core-game';
import { knownProcess } from '../../../processes/processTable';
import City from '@civ-clone/core-city/City';
import Criterion from '@civ-clone/core-rule/Criterion';
import Effect from '@civ-clone/core-rule/Effect';
import { Low } from '@civ-clone/core-rule/Priorities';
import ProcessYield from '@civ-clone/core-city/Rules/ProcessYield';
import Yield from '@civ-clone/core-yield/Yield';
import { reduceYield } from '@civ-clone/core-yield/lib/reduceYields';

/** One that makes culture instead of building has done what it was for once its borders grow. */
const endCultureProcess = (
  city: City,
  { cityBuilds }: Pick<Game, 'cityBuilds'>
): void => {
  const build = cityBuilds.getByCity(city);

  if (
    knownProcess(build?.building()?.item())?.entry.productionToCommerceModifiers
      .culture
  ) {
    build.cancel();
  }
};

/** A city's culture is felt about it as its food is brought in, once its own share is gathered (`base-yield-culture`). */
export const getRules = (
  game: BordersGame & Pick<Game, 'cityBuilds'>
): ProcessYield[] => [
  new ProcessYield(
    'civ4-culture:city/process-yield/spread',
    new Low(),
    new Criterion((cityYield: Yield): boolean => cityYield instanceof Food),
    new Effect((cityYield: Yield, city: City, yields: Yield[]): void => {
      if (city.destroyed()) {
        return;
      }

      const made = reduceYield(yields, Culture),
        level = levelOf(city, game),
        // To the hundredth, as it's counted.
        before = Math.round((cultureOf(city, game) - made) * 100) / 100;

      spreadCulture(city, made, game);

      if (level > levelFor(Math.max(0, before))) {
        game.engine.emit('city:culture-grown', city, cultureLevels[level].key);
        endCultureProcess(city, game);
      }
    })
  ),
];

export default getRules;
