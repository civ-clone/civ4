import { Game } from '@civ-clone/core-game';
import Player from '@civ-clone/core-player/Player';
import { civilizations } from '@civ-clone/base-game-end/lib/civilizations';
import isHuman from '@civ-clone/base-difficulty/lib/isHuman';

/** Whether `player` is a civilization no person plays, and so one these rules decide for. */
export const isComputer = (player: Player, { clients, rules }: Game): boolean =>
  civilizations([player], rules).length > 0 && !isHuman(player, clients);

export default isComputer;
