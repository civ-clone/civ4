import Destroyed from '@civ-clone/core-city/Rules/Destroyed';
import { Game } from '@civ-clone/core-game';
/** A city that's gone has nothing left to celebrate. */
export declare const getRules: ({
  pendingEffects,
}: Pick<Game, 'pendingEffects'>) => Destroyed[];
export default getRules;
