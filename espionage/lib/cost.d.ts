import City from '@civ-clone/core-city/City';
import { EspionageEntry } from '../../tables/espionage';
import { Game } from '@civ-clone/core-game';
import Player from '@civ-clone/core-player/Player';
import Tile from '@civ-clone/core-world/Tile';
import Unit from '@civ-clone/core-unit/Unit';
/** What a city does to keep spies out, in percent of what they'd pay. */
export declare const guardOf: (city: City, game: Game) => number;
/**
 * What a mission of so many points by itself costs `player` against `on`, there, by `spy` or by what they've gathered
 *  alone: less the longer a spy has lain low, and more while they're watched for.
 */
export declare const priceAt: (
  mission: EspionageEntry,
  player: Player,
  on: Player,
  tile: Tile,
  spy: Unit | null,
  game: Game
) => (base: number) => number;
/** Whether `player` has gathered as much as `cost` against `on`. Having none at all is never enough. */
export declare const canAfford: (
  player: Player,
  on: Player,
  cost: number,
  game: Pick<Game, 'extension'>
) => boolean;
