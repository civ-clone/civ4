import { heldBy, holderOf } from '@civ-clone/core-territory/TileOwner';
import { Citizen } from '../../city/Specialists';
import City from '@civ-clone/core-city/City';
import { Game } from '@civ-clone/core-game';
import Tile from '@civ-clone/core-world/Tile';
import { drawBorders } from './borders';
import { settle } from '../../happiness/lib/settle';

/**
 * Works out everybody's borders again, and has anybody idle in a city that comes by land near enough to work find work on
 *  it, be it the city's own or another's of the same player: whoever lost theirs to somebody else's culture is idle until
 *  then. Everybody at work stays where they are. `founded` is a city that nobody works for yet, and `taken` one that has
 *  just changed hands, whose land is as new to those it has come to as any.
 */
export const redraw = (
  game: Game,
  { founded, taken }: { founded?: City; taken?: City } = {}
): void => {
  const pictureOf = (
      city: City,
      except: Set<Tile> = new Set()
    ): { own: Set<Tile>; ours: Set<Tile> } => {
      const held = new Set(heldBy(city)),
        near = city.tiles().filter((tile) => !except.has(tile));

      return {
        own: new Set(near.filter((tile) => held.has(tile))),
        ours: new Set(near.filter((tile) => holderOf(tile) === city.player())),
      };
    },
    newcomers = new Set(taken === undefined ? [] : heldBy(taken)),
    before = game.cities
      .filter((city) => city !== founded && !city.destroyed())
      .map((city) => ({ city, was: pictureOf(city, newcomers) }));

  drawBorders(game, founded);

  before
    .filter(({ city, was }) => {
      const now = pictureOf(city);

      return (
        [...now.own].some((tile) => !was.own.has(tile)) ||
        [...now.ours].some((tile) => !was.ours.has(tile))
      );
    })
    .forEach(({ city }) => {
      const idle = game.specialists
        .getByCity(city)
        .filter((specialist) => specialist instanceof Citizen);

      if (idle.length > 0) {
        game.specialists.unregister(...idle);
        settle(city, game);
      }
    });
};

export default redraw;
