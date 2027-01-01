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
/** Whether `unit` may clear `feature` from `tile`: it's there, and isn't somebody's that we're at peace with. */
export declare const mayClear: (
  unit: Unit,
  tile: Tile,
  feature: string,
  game: Pick<Game, 'interactions' | 'terrainFeatures'>
) => boolean;
/** How much of a job `unit` does in a turn. */
export declare const workRateOf: (
  unit: Unit,
  game: Pick<
    Game,
    | 'cities'
    | 'cityImprovements'
    | 'clients'
    | 'difficulty'
    | 'extension'
    | 'playerResearch'
  >
) => number;
