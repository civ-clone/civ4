import { Game } from '@civ-clone/core-game';
import Start from '@civ-clone/core-turn-based-game/Rules/Start';
/**
 * The land nobody has is never empty. Beasts live there at first, and once the civilizations have spread a little and some
 *  time's gone by the barbarians come in their place, by land and by sea, and found cities of their own.
 */
export declare const getRules: (game: Game) => Start[];
export default getRules;
