import Action from '@civ-clone/core-player/Rules/Action';
import { Game } from '@civ-clone/core-game';
/** What a player can do by how they govern: change it, and hurry or draft their people where it lets them. */
export declare const getRules: (game: Game) => Action[];
export default getRules;
