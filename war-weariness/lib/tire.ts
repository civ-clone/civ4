import { Game } from '@civ-clone/core-game';
import Player from '@civ-clone/core-player/Player';
import Tile from '@civ-clone/core-world/Tile';
import { cultureOnTiles } from '../../culture/CultureOnTile';
import { haveOpenBorders } from '../../diplomacy/lib/borders';
import isBarbarian from '@civ-clone/base-civilization-barbarian/isBarbarian';
import { warWeariness } from '../WarWeariness';

type TiringGame = Pick<Game, 'extension' | 'interactions'>;

/** How much of the culture on `tile` is `player`'s, or that of somebody whose borders are open to them. */
const friendlyCulture = (
  tile: Tile,
  player: Player,
  game: TiringGame
): number =>
  game
    .extension(cultureOnTiles)
    .getByTile(tile)
    .filter(
      (culture) =>
        culture.player() === player ||
        haveOpenBorders(culture.player(), player, game)
    )
    .reduce((total, culture) => total + culture.value(), 0);

const tireBy = (
  player: Player,
  rival: Player,
  amount: number,
  game: Pick<Game, 'extension'>
): void => {
  if (
    amount > 0 &&
    player !== rival &&
    !isBarbarian(player) &&
    !isBarbarian(rival)
  ) {
    game.extension(warWeariness).between(player, rival).add(amount);
  }
};

/**
 * Something has happened on `tile` that tires `player`'s people of war with `rival`: the more so the further from home it
 *  is. Nobody minds fighting in their own country, and nobody tires of fighting barbarians.
 */
export const tire = (
  player: Player,
  rival: Player,
  tile: Tile,
  points: number,
  game: TiringGame
): void => {
  const ours = friendlyCulture(tile, player, game),
    theirs = friendlyCulture(tile, rival, game),
    share =
      ours + theirs === 0 ? 100 : Math.floor((100 * theirs) / (ours + theirs));

  tireBy(player, rival, share * points, game);
};

/** The same of something they mind as much wherever it happened. */
export const tireAnywhere = (
  player: Player,
  rival: Player,
  points: number,
  game: Pick<Game, 'extension'>
): void => tireBy(player, rival, 100 * points, game);

export default tire;
