import City from '@civ-clone/core-city/City';
import { Game } from '@civ-clone/core-game';
/**
 * Has `city`'s people find work again on the land it has: it has just come by it, or come by it again. Those who were left
 *  with nothing to do go back to it, and specialists go on as they are.
 */
export declare const putToWork: (city: City, game: Game) => void;
export default putToWork;
