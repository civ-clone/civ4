import Criterion from '@civ-clone/core-rule/Criterion';
import Effect from '@civ-clone/core-rule/Effect';
import { Game } from '@civ-clone/core-game';
import { Gold } from '../../../city/Yields';
import PillagedBy from '@civ-clone/base-unit-action-pillage/Rules/PillagedBy';
import Tile from '@civ-clone/core-world/Tile';
import TileImprovement from '@civ-clone/core-tile-improvement/TileImprovement';
import Unit from '@civ-clone/core-unit/Unit';
import { holderOf } from '@civ-clone/core-territory/TileOwner';
import { knownImprovement } from '../../improvementTable';

/** There's gold in pillaging what isn't one's own and more of it in a Town than a Farm. */
export const getRules = (
  game: Pick<Game, 'engine' | 'playerTreasuries' | 'rng'>
): PillagedBy[] => [
  new PillagedBy(
    'civ4-improvements:unit/pillaged-by/gold',
    new Criterion(
      (unit: Unit, tile: Tile): boolean => holderOf(tile) !== unit.player()
    ),
    new Effect((unit: Unit, tile: Tile, improvement: TileImprovement): void => {
      const most = knownImprovement(improvement)?.entry.pillageGold ?? 0,
        gold = Math.floor(most * game.rng()) + Math.floor(most * game.rng());

      if (gold > 0) {
        game.playerTreasuries
          .getByPlayerAndType(unit.player(), Gold)
          .add(new Gold(gold));
        game.engine.emit('unit:pillaged-gold', unit, tile, gold);
      }
    })
  ),
];

export default getRules;
