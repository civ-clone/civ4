import { Game } from '@civ-clone/core-game';
import Player from '@civ-clone/core-player/Player';
import Tile from '@civ-clone/core-world/Tile';
type Irrigated = Pick<
  Game,
  | 'cities'
  | 'extension'
  | 'players'
  | 'playerResearch'
  | 'terrainFeatures'
  | 'tileImprovements'
>;
/** Whether `player` farms land with no water near. */
export declare const needsNoIrrigation: (
  game: Irrigated,
  player: Player
) => boolean;
/** Whether water could go on from `tile`, if it had any: across a farm, or a city that isn't on a hill. */
export declare const isChannel: (game: Irrigated, tile: Tile) => boolean;
/**
 * Whether water has come to `tile`, across it and any number like it, from fresh water. It's the same for all that are
 *  joined, so it's worked out once for them together.
 */
export declare const isIrrigated: (game: Irrigated, tile: Tile) => boolean;
/** Whether `tile` has water to farm with: its own, or what comes from beside it. */
export declare const hasIrrigation: (game: Irrigated, tile: Tile) => boolean;
/**
 * The tiles whose water may be other than it was, if `tiles` have become a farm, a city, a lake or somebody's, or stopped
 *  being one: each farm joined to them, and what's beside those.
 */
export declare const watered: (game: Irrigated, ...tiles: Tile[]) => Tile[];
export {};
