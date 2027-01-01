import { JobGame } from '../../lib/jobs';
import Activate from '@civ-clone/core-unit/Rules/Activate';
import Built from '@civ-clone/core-tile-improvement/Rules/Built';
import FeatureCleared from '../../../improvements/Rules/FeatureCleared';
import Moved from '@civ-clone/core-unit/Rules/Moved';
/** What becomes of a job once it's ordered, and of the others on a tile once one of them is done. */
export declare const getRules: (
  game: JobGame
) => (Activate | Built | FeatureCleared | Moved)[];
export default getRules;
