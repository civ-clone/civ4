import { Game } from '@civ-clone/core-game';
import Player from '@civ-clone/core-player/Player';
import Tile from '@civ-clone/core-world/Tile';
import { holderOf } from '@civ-clone/core-territory/TileOwner';
import { knownImprovement } from '../improvementTable';

type FortGame = Pick<Game, 'cities' | 'tileImprovements'>;

// What `player`'s units have the use of on `tile`: what's on their own land, or nobody's.
const improvementFor = (
  tile: Tile,
  player: Player,
  { tileImprovements }: Pick<FortGame, 'tileImprovements'>
) => {
  const holder = holderOf(tile);

  return holder !== null && holder !== player
    ? null
    : tileImprovements
        .getByTile(tile)
        .map(knownImprovement)
        .find((known) => known !== null)?.entry ?? null;
};

/** What `tile`'s improvement gives `player`'s units defending it, in percent. */
export const builtDefence = (
  tile: Tile,
  player: Player,
  game: Pick<FortGame, 'tileImprovements'>
): number => improvementFor(tile, player, game)?.defenseModifier ?? 0;

/** Whether `tile` has a city, or a Fort, which is as good as one to `player`'s units. */
export const isCityTo = (tile: Tile, player: Player, game: FortGame): boolean =>
  game.cities.getByTile(tile) !== null ||
  improvementFor(tile, player, game)?.actsAsCity === true;
