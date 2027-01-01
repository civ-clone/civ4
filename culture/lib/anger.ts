import City from '@civ-clone/core-city/City';
import { Game } from '@civ-clone/core-game';
import { areEnemies } from '../../diplomacy/lib/enemies';
import { cultureOnTiles } from '../CultureOnTile';
import { defines } from '../../tables/defines';
import { isAlive } from './cityCulture';

/** How many of `city`'s people, in thousandths, would sooner be somebody else's, whose culture is felt there: more at war with them. */
export const cultureAnger = (
  city: City,
  game: Pick<Game, 'cities' | 'extension' | 'interactions' | 'units'>
): number => {
  const felt = game
      .extension(cultureOnTiles)
      .getByTile(city.tile())
      .filter((entry) => entry.value() > 0 && isAlive(entry.player(), game)),
    total = felt.reduce((sum, entry) => sum + entry.value(), 0),
    others = felt
      .filter((entry) => entry.player() !== city.player())
      .reduce(
        (sum, entry) =>
          sum +
          (areEnemies(city.player(), entry.player(), game)
            ? Math.floor(
                (entry.value() *
                  (100 + defines.AT_WAR_CULTURE_ANGER_MODIFIER)) /
                  100
              )
            : entry.value()),
        0
      );

  return total === 0
    ? 0
    : Math.floor((defines.CULTURE_PERCENT_ANGER * others) / total);
};

export default cultureAnger;
