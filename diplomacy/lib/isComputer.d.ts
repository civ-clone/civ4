import { Game } from '@civ-clone/core-game';
import Player from '@civ-clone/core-player/Player';
/** Whether `player` is a civilization no person plays, and so one these rules decide for. */
export declare const isComputer: (
  player: Player,
  { clients, rules }: Game
) => boolean;
export default isComputer;
