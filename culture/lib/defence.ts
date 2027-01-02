import City from '@civ-clone/core-city/City';
import { Game } from '@civ-clone/core-game';
import { cityTempers } from '../CityTemper';
import { cultureLevels } from '../../tables/cultureLevels';
import { levelOf, unrestIn } from './cityCulture';
import { workingFor, workingIn } from '../../buildings/lib/buildings';

type DefenceGame = Pick<
  Game,
  'cities' | 'cityImprovements' | 'extension' | 'playerResearch'
>;

/**
 * What `city` itself would add to whoever defends it with nothing worn down, in percent: its walls or its culture, whichever
 *  is the more, and what wonders add to all its player's. Guns take no notice of `walls`.
 */
const wholeDefence = (city: City, walls: boolean, game: DefenceGame): number =>
  Math.max(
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

/** What `city` itself adds to whoever defends it, in percent, as worn down as it is. In unrest it's no help. */
export const cityDefence = (
  city: City,
  walls: boolean,
  game: DefenceGame
): number =>
  unrestIn(city, game) > 0
    ? 0
    : Math.floor(
        (wholeDefence(city, walls, game) *
          (100 -
            (game.extension(cityTempers).getByCity(city)?.battered() ?? 0))) /
          100
      );

/** Wears `city`'s defences down by `amount` of what they'd add, less what its walls save of that unless the shells go over them. */
export const batter = (
  city: City,
  amount: number,
  overWalls: boolean,
  game: DefenceGame
): void => {
  const whole = wholeDefence(city, true, game),
    saved = overWalls
      ? 0
      : workingIn(city, game).reduce(
          (total, { entry }) => total + (entry.bombardDefense ?? 0),
          0
        );

  if (whole > 0) {
    game
      .extension(cityTempers)
      .forCity(city)
      .batter(
        Math.floor(
          (100 * Math.floor((amount * Math.max(0, 100 - saved)) / 100)) / whole
        )
      );
  }
};

export default cityDefence;
