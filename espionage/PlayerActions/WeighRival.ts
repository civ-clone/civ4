import Player from '@civ-clone/core-player/Player';
import PlayerAction from '@civ-clone/core-player/PlayerAction';

/** Choosing how much of the espionage points its player makes is gathered against `value`, beside everybody else they've met. */
export class WeighRival extends PlayerAction<Player> {
  constructor(player: Player, rival: Player) {
    super(player, rival);
  }
}

export default WeighRival;
