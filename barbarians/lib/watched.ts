import { Game } from '@civ-clone/core-game';
import Tile from '@civ-clone/core-world/Tile';
import { apart } from '../../world/lib/apart';
import { defines } from '../../tables/defines';
import { isBarbarian } from '@civ-clone/base-civilization-barbarian/isBarbarian';
import { tileOwners } from '@civ-clone/core-territory/TileOwner';

/** Every tile that somebody's watching: what their units see, and their own land and all beside it. */
export const watchedTiles = (
  game: Pick<Game, 'extension' | 'units'>
): Set<Tile> => {
  const watched = new Set<Tile>(),
    watch = (from: Tile, sight: number): void => {
      watched.add(from);
      from
        .getSurroundingArea(sight)
        .entries()
        .filter((tile) => apart(from, tile).across <= sight)
        .forEach((tile) => watched.add(tile));
    };

  game.units
    .filter((unit) => !unit.destroyed() && !isBarbarian(unit.player()))
    .forEach((unit) => watch(unit.tile(), unit.visibility().value()));
  game
    .extension(tileOwners)
    .filter((owner) => !isBarbarian(owner.player()))
    .forEach((owner) => watch(owner.tile(), defines.PLOT_VISIBILITY_RANGE));

  return watched;
};

export default watchedTiles;
