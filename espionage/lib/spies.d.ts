import { MissionOffer } from './missions';
import { Game } from '@civ-clone/core-game';
import Player from '@civ-clone/core-player/Player';
import Unit from '@civ-clone/core-unit/Unit';
export declare const isSpy: (unit: Unit) => boolean;
/** Whose land `unit` is on, if they're somebody to spy on. */
export declare const hostOf: (unit: Unit, game: Game) => Player | null;
/** In percent, how likely `spy` is to be caught by `on`, before what it's doing is taken into account. */
export declare const riskOf: (spy: Unit, on: Player, game: Game) => number;
/** In percent, how likely it is once `modifier` percent more of it is allowed for. */
export declare const chanceOfCapture: (
  spy: Unit,
  on: Player,
  modifier: number,
  game: Game
) => number;
/**
 * `on` may catch `spy`, who's lost if they do, and may be made to say who sent them. Says whether they did.
 *
 * `spy:caught` says who sent them whether or not they gave it away, as their own player's to know: whoever tells `on` of it
 *  has to go by `isNamed`.
 */
export declare const isCaught: (
  spy: Unit,
  on: Player,
  modifier: number,
  game: Game,
  mission?: string | null
) => boolean;
/** Each turn a spy spends on somebody's land they may be found: less likely where they're let in. */
export declare const lieLow: (spy: Unit, game: Game) => void;
/** What `spy` could do now: nothing in a turn they've moved in. */
export declare const offersFor: (spy: Unit, game: Game) => MissionOffer[];
/**
 * `spy` carries out `mission`, on `target` where there's more than one thing to, if they aren't caught before, which
 *  leaves what it'd cost unspent. They may be caught after, too, or else are back in their capital. Says whether it was done.
 *
 * `spy:mission` says whose doing it was, which whoever it was done to is never to be told: only `spy:caught` may.
 */
export declare const carryOut: (
  spy: Unit,
  mission: string,
  target: string | null,
  game: Game
) => boolean;
/** The points a Great Spy is worth against whoever's city they're in, for which they're used up. */
export declare const infiltrationOf: (unit: Unit, game: Game) => number;
export declare const infiltrate: (unit: Unit, game: Game) => boolean;
