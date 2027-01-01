import SharedWork from '@civ-clone/core-unit/Rules/SharedWork';
import { Game } from '@civ-clone/core-game';
import SharedJob from '@civ-clone/core-unit/Rules/SharedJob';
import WorkRate from '@civ-clone/core-unit/Rules/WorkRate';
/** Workers at the same job on a tile do it together. */
export declare const getRules: (
  game: Game
) => (SharedJob | SharedWork | WorkRate)[];
export default getRules;
