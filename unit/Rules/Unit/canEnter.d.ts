import CanEnter from '@civ-clone/core-unit/Rules/CanEnter';
import { Game } from '@civ-clone/core-game';
/** Where nobody can go, and where some can't until their player knows how. */
export declare const getRules: (
  game: Pick<
    Game,
    | 'cities'
    | 'playerResearch'
    | 'terrainFeatures'
    | 'tileImprovements'
    | 'units'
  >
) => CanEnter[];
export default getRules;
