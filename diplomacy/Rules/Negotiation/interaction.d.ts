import { Game } from '@civ-clone/core-game';
import Interaction from '@civ-clone/core-diplomacy/Rules/Negotiation/Interaction';
/** What's said in talks is kept, as the talks are. */
export declare const getRules: (
  game: Pick<Game, 'interactions'>
) => Interaction[];
export default getRules;
