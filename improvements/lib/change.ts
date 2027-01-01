import { Game } from '@civ-clone/core-game';
import Tile from '@civ-clone/core-world/Tile';
import TileImprovement from '@civ-clone/core-tile-improvement/TileImprovement';
import { forgetYields } from '../../world/lib/forgetYields';
import { knownImprovement } from '../improvementTable';
import { watered } from './irrigation';

/** Has what `tile` makes worked out again now that `improvement` is there or has gone, and what the water of a farm came to. */
export const improvementChanged = (
  game: Game,
  tile: Tile,
  improvement: TileImprovement
): void =>
  forgetYields(
    game,
    ...(knownImprovement(improvement)?.entry.carriesIrrigation
      ? watered(game, tile)
      : [tile])
  );

export default improvementChanged;
