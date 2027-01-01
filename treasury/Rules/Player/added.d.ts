import Added from '@civ-clone/core-player/Rules/Added';
import { Game } from '@civ-clone/core-game';
/** The gold that everybody starts with, a game that starts later than the Ancient era not being one of ours yet. */
export declare const STARTING_GOLD: number;
export declare const getRules: ({
  cityBuilds,
  playerTreasuries,
  rules,
}: Pick<Game, 'cityBuilds' | 'playerTreasuries' | 'rules'>) => Added[];
export default getRules;
