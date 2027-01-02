import City from '@civ-clone/core-city/City';
import { CitySiteWorth } from '@civ-clone/base-strategy-ai/Rules/CitySite';
import { Game } from '@civ-clone/core-game';
import Player from '@civ-clone/core-player/Player';
import Tile from '@civ-clone/core-world/Tile';
/** What a site's tiles come to, at the least: about half of them good ones. */
export declare const ENOUGH = 70;
/** What a resource to be had is worth to a site besides what it grows. */
export declare const RESOURCE = 12;
/** What's within another city's reach already is worth this much of what it would be. */
export declare const SHARED = 0.3;
/** How large a city is before it stops growing for Settlers' sake. */
export declare const SETTLING_SIZE = 2;
/** And once there are others: it makes the next ones sooner for having grown. */
export declare const LATER_SIZE = 3;
/** The least of its commerce a player has over after its costs for it to take on another city, past its first few. */
export declare const SPARE = 0.5;
/** Where and how fast the computer players settle, for one game. */
export declare class Settling {
  #private;
  constructor(game: Game);
  private areaOf;
  /** How good a place `tile` is for a city of `player`'s, or `null` for one no city should be. */
  site(player: Player, tile: Tile): CitySiteWorth | null;
  /** Whether `player` can do with another city: they have few, or keep enough of what the rest make. */
  roomToGrow(player: Player): boolean;
  /** Workers for each city: one at the start, before there's anybody to join them. */
  workersWanted(player: Player): number;
  /** Whether `city` builds Settlers before anything else, and has somebody to go with them. */
  settlersFirst(city: City): boolean;
  /** Whether it would: it's large enough, with few enough of them about already. */
  wantsToSettle(city: City): boolean;
}
export default Settling;
