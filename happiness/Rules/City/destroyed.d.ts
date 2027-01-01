import Captured from '@civ-clone/core-city/Rules/Captured';
import Destroyed from '@civ-clone/core-city/Rules/Destroyed';
import { Game } from '@civ-clone/core-game';
/** A city that's gone has nothing left to celebrate, and nor does one that's taken. */
export declare const getRules: ({
  pendingEffects,
}: Pick<Game, 'pendingEffects'>) => (Captured | Destroyed)[];
export default getRules;
