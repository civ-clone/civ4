import { BuildEntry } from '../../tables/builds';
import { Game } from '@civ-clone/core-game';
import Tile from '@civ-clone/core-world/Tile';
import Unit from '@civ-clone/core-unit/Unit';
/** All there is to do to have `build` done on `tile`: clearing what it takes the place of too. */
export declare const jobWork: (
  build: BuildEntry,
  tile: Tile,
  game: Pick<Game, 'terrainFeatures'>
) => number;
/** How much of a job `unit` does in a turn. */
export declare const workRateOf: (
  unit: Unit,
  game: Pick<Game, 'clients' | 'difficulty' | 'playerResearch'>
) => number;
