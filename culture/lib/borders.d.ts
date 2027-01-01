import City from '@civ-clone/core-city/City';
import { Game } from '@civ-clone/core-game';
import Player from '@civ-clone/core-player/Player';
import Tile from '@civ-clone/core-world/Tile';
export type BordersGame = Pick<
  Game,
  | 'cities'
  | 'engine'
  | 'extension'
  | 'landMasses'
  | 'playerWorlds'
  | 'rules'
  | 'workedTiles'
>;
/** The tiles as far from `centre` as culture of that level reaches, and how far each is: at least one, itself included. */
export declare const reachedFrom: (
  centre: Tile,
  level: number
) => [Tile, number][];
/** A turn of `city`'s culture is felt about it, the more the nearer and the more it makes. */
export declare const spreadCulture: (
  city: City,
  rate: number,
  game: BordersGame
) => void;
/**
 * Which city holds each tile: the nearest of whoever's culture is most felt there. One that's nobody's with the same
 *  player's on every side of it is theirs as well. A city's own tile is its own, whoever's culture is felt there.
 */
export declare const claims: (
  game: BordersGame,
  founded?: City
) => Map<Tile, City>;
/** Works out everybody's borders again, and has what changed take effect. */
export declare const drawBorders: (game: BordersGame, founded?: City) => void;
/**
 * Whose culture is most felt in `city` itself, of those whose cities reach it, its owner included. They may be whoever its
 *  people would rather belong to.
 */
export declare const admiredIn: (
  city: City,
  game: BordersGame
) => Player | null;
/** The most people `city` has ever had. */
export declare const mostPeopleIn: (
  city: City,
  game: Pick<Game, 'cityGrowth' | 'extension'>
) => number;
