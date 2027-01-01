import { Game } from '@civ-clone/core-game';
import Player from '@civ-clone/core-player/Player';
import Tile from '@civ-clone/core-world/Tile';
import Unit from '@civ-clone/core-unit/Unit';
export type CaptureGame = Pick<
  Game,
  | 'cities'
  | 'engine'
  | 'extension'
  | 'interactions'
  | 'rules'
  | 'transports'
  | 'units'
>;
/** What was captured on a tile from one player, and what was destroyed: the names of their kinds as they were lost. */
export interface Haul {
  from: Player;
  captured: string[];
  destroyed: string[];
}
/** Whether `unit` and `other` fight where they meet: nobody is at peace with a ship they can't tell the owner of. */
export declare const fights: (
  unit: Unit,
  other: Unit,
  { interactions }: Pick<CaptureGame, 'interactions'>
) => boolean;
/** Who `ship` carries. */
export declare const aboard: (
  ship: Unit,
  { transports }: Pick<CaptureGame, 'transports'>
) => Unit[];
/** Whether nobody on `tile` stops `unit` from walking in: there are only its enemies, and none can defend itself. */
export declare const isUndefended: (
  tile: Tile,
  unit: Unit,
  game: CaptureGame
) => boolean;
/** Whether `unit` ever takes a city: gunships don't, nor do beasts. */
export declare const takesCities: (unit: Unit) => boolean;
/**
 * `by` has whoever on `tile` can't defend themselves: Settlers and Workers are put to work, and the rest are lost. So is
 *  everybody aboard a ship that's lost, soldiers too.
 */
export declare const takeAll: (by: Unit, tile: Tile, game: CaptureGame) => void;
