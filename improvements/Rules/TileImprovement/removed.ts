import Criterion from '@civ-clone/core-rule/Criterion';
import Effect from '@civ-clone/core-rule/Effect';
import { Game } from '@civ-clone/core-game';
import Pillaged from '@civ-clone/core-tile-improvement/Rules/Pillaged';
import Removed from '@civ-clone/core-tile-improvement/Rules/Removed';
import Tile from '@civ-clone/core-world/Tile';
import TileImprovement from '@civ-clone/core-tile-improvement/TileImprovement';
import { growths } from '../../Growth';
import { improvementChanged } from '../../lib/change';
import { improvementTable, knownImprovement } from '../../improvementTable';

/** An improvement that's taken away is gone. One that's pillaged may leave something: a Town, a Village. */
export const getRules = (game: Game): (Pillaged | Removed)[] => {
  const there = new Criterion(
      (tile: Tile, improvement: TileImprovement): boolean =>
        game.tileImprovements.getByTile(tile).includes(improvement)
    ),
    takeAway = (tile: Tile, improvement: TileImprovement): void => {
      game.tileImprovements.unregister(improvement);
      game.extension(growths).forget(improvement);
      improvementChanged(game, tile, improvement);
    };

  return [
    new Removed(
      'civ4-improvements:tile-improvement/removed',
      there,
      new Effect((tile: Tile, improvement: TileImprovement): void => {
        takeAway(tile, improvement);
        game.engine.emit('tile-improvement:removed', tile, improvement);
      })
    ),
    new Pillaged(
      'civ4-improvements:tile-improvement/pillaged',
      there,
      new Effect((tile: Tile, improvement: TileImprovement): void => {
        const left = improvementTable.find(
          ({ entry }) =>
            entry.key ===
            knownImprovement(improvement)?.entry.improvementPillage
        );

        takeAway(tile, improvement);
        game.engine.emit('tile-improvement:pillaged', tile, improvement);

        if (left !== undefined) {
          new left.improvement(tile, game.rules);
        }
      })
    ),
  ];
};

export default getRules;
