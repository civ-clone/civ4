import { Citizen } from '../../city/Specialists';
import City from '@civ-clone/core-city/City';
import { Game } from '@civ-clone/core-game';
import { drawBorders } from './borders';
import { heldBy } from '@civ-clone/core-territory/TileOwner';
import { putToWork } from './putToWork';

/**
 * Works out everybody's borders again, and has the people of any city that gains land, and has somebody idle, find work
 *  on it: whoever lost theirs to somebody else's culture is idle until then. `founded` is a city that nobody works for yet.
 */
export const redraw = (game: Game, founded?: City): void => {
  const before = game.cities
    .filter((city) => city !== founded && !city.destroyed())
    .map((city) => ({ city, held: new Set(heldBy(city)) }));

  drawBorders(game, founded);

  before
    .filter(
      ({ city, held }) =>
        game.specialists
          .getByCity(city)
          .some((specialist) => specialist instanceof Citizen) &&
        heldBy(city)?.some((tile) => !held.has(tile))
    )
    .forEach(({ city }) => putToWork(city, game));
};

export default redraw;
