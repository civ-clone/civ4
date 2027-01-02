import { Game } from '@civ-clone/core-game';
import Player from '@civ-clone/core-player/Player';
import { holderOf } from '@civ-clone/core-territory/TileOwner';

type LandGame = Pick<Game, 'cities' | 'landMasses'>;

const landMassesOf = (player: Player, { cities, landMasses }: LandGame) =>
  new Set(
    cities
      .getByPlayer(player)
      .map((city) => landMasses.getByTile(city.tile()))
      .filter((landMass) => landMass !== null)
  );

/** Whether `player` and `other` have cities that can be marched to from each other's. */
export const shareLand = (
  player: Player,
  other: Player,
  game: LandGame
): boolean => {
  const ours = landMassesOf(player, game);

  return [...landMassesOf(other, game)].some((landMass) => ours.has(landMass));
};

/** How many tiles `player`'s cities could work, were they not `other`'s. */
export const landLostTo = (
  player: Player,
  other: Player,
  { cities }: Pick<Game, 'cities'>
): number =>
  new Set(
    cities
      .getByPlayer(player)
      .flatMap((city) => city.tiles().entries())
      .filter((tile) => tile.isLand() && holderOf(tile) === other)
  ).size;
