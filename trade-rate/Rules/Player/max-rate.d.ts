import { Game } from '@civ-clone/core-game';
import MaxRate from '@civ-clone/core-trade-rate/Rules/MaxRate';
/** Commerce goes to culture only with what opens that, and to espionage only once there's somebody to spy on. */
export declare const getRules: (
  game: Pick<Game, 'interactions' | 'playerResearch' | 'players'>
) => MaxRate[];
export default getRules;
