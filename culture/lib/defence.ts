import City from '@civ-clone/core-city/City';
import { Game } from '@civ-clone/core-game';
import { cultureLevels } from '../../tables/cultureLevels';
import { levelOf, unrestIn } from './cityCulture';
import { workingFor, workingIn } from '../../buildings/lib/buildings';

/**
 * What `city` itself adds to whoever defends it, in percent: its walls or its culture, whichever is the more, and what
 *  wonders add to all its player's. Guns take no notice of `walls`. In unrest it's no help.
 */
export const cityDefence = (
  city: City,
  walls: boolean,
  game: Pick<
    Game,
    'cities' | 'cityImprovements' | 'extension' | 'playerResearch'
  >
): number =>
  unrestIn(city, game) > 0
    ? 0
    : Math.max(
        cultureLevels[levelOf(city, game)].cityDefenseModifier ?? 0,
        walls
          ? workingIn(city, game).reduce(
              (total, { entry }) => total + (entry.defense ?? 0),
              0
            )
          : 0
      ) +
      workingFor(city.player(), game).reduce(
        (total, { entry }) => total + (entry.allCityDefense ?? 0),
        0
      );

export default cityDefence;
