import City from '@civ-clone/core-city/City';
import { Game } from '@civ-clone/core-game';
/** How many of `city`'s people, in thousandths, would sooner not fight those who share a religion with them: by how much of the world they have it in. */
export declare const religiousAnger: (city: City, game: Game) => number;
export default religiousAnger;
