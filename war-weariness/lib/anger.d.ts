import City from '@civ-clone/core-city/City';
import { Game } from '@civ-clone/core-game';
import Player from '@civ-clone/core-player/Player';
/** How many of `player`'s people, in thousandths of them, their wars make unhappy, before what calms a city. */
export declare const wearyOf: (player: Player, game: Game) => number;
/** How many of `city`'s people, in thousandths of them, are tired of war. */
export declare const warAnger: (city: City, game: Game) => number;
export default warAnger;
