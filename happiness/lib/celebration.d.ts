import City from '@civ-clone/core-city/City';
import { Game } from '@civ-clone/core-game';
/** Recorded in the save for a city celebrating "We Love the King Day". */
export declare const LEADER_CELEBRATION = 'civ4-happiness:leader-celebration';
/** Whether `city` celebrates "We Love the King Day", and so costs nothing. */
export declare const isCelebrating: (
  city: City,
  { pendingEffects }: Pick<Game, 'pendingEffects'>
) => boolean;
export default isCelebrating;
