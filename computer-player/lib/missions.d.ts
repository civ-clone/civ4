import City from '@civ-clone/core-city/City';
import { Game } from '@civ-clone/core-game';
import Player from '@civ-clone/core-player/Player';
import Tile from '@civ-clone/core-world/Tile';
import { UnitEntry } from '../../tables/units';
/** Whether whoever `entry` is of is a Missionary or an Executive: somebody with something to take to cities. */
export declare const isEnvoy: ({
  corporationSpreads,
  religionSpreads,
}: UnitEntry) => boolean;
/** The cities `player` would send such as `entry` to from `from`, by land: their own first, and the nearest of each. */
export declare const missionsFrom: (
  from: Tile,
  player: Player,
  { corporationSpreads, religionSpreads }: UnitEntry,
  game: Game
) => City[];
/** How keen `player` is on sending such as `entry`, for `missions` they could go on: what a religion is worth, or the best branch. Ours. */
export declare const missionWorth: (
  player: Player,
  { corporationSpreads }: UnitEntry,
  missions: City[],
  game: Game
) => number;
export default missionsFrom;
