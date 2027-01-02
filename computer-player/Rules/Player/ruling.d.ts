import { Build } from '@civ-clone/core-city-build/Rules/Build';
import BuildWeight from '@civ-clone/base-leader-personality/Rules/Player/BuildWeight';
import City from '@civ-clone/core-city/City';
import { Game } from '@civ-clone/core-game';
import Player from '@civ-clone/core-player/Player';
import TurnStart from '@civ-clone/core-player/Rules/TurnStart';
/** What a player keeps back, and so much more for each city. */
export declare const RESERVE = 20;
export declare const RESERVE_PER_CITY = 5;
/** The food a city with room to grow has to spare each turn, where its tiles have it. */
export declare const GROWS_WITH = 2;
/** Nobody starts a Wonder with fewer cities than this, before this turn. */
export declare const CITIES_FOR_WONDERS = 3;
export declare const WONDERS_ANYWAY = 120;
/** The civics `player` would do best to take up now, if it's worth the Anarchy. */
export declare const civicsWanted: (player: Player, game: Game) => string[];
/** Puts `city`'s citizens where they do most good for what it needs now. */
export declare const placeCitizens: (city: City, game: Game) => void;
export declare const getRules: (
  game: Game
) => (Build | BuildWeight | TurnStart)[];
export default getRules;
