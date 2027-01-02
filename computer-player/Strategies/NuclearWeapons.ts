import { Game } from '@civ-clone/core-game';
import { NoOrders } from '../../unit/Actions';
import NuclearAttack from '@civ-clone/base-unit-action-nuclear-attack/NuclearAttack';
import PlayerAction from '@civ-clone/core-player/PlayerAction';
import Strategy from '@civ-clone/core-strategy/Strategy';
import Unit from '@civ-clone/core-unit/Unit';
import { blastOf } from '../../nuclear/lib/weapons';
import giveOrder from '@civ-clone/base-strategy-ai/lib/Unit/giveOrder';
import isHuman from '@civ-clone/base-difficulty/lib/isHuman';
import isUnitAction from '@civ-clone/base-strategy-ai/Strategies/lib/isUnitAction';
import { targetFor } from '../lib/nuclear';

/** Sends a nuclear weapon where it would do its player's enemies the most harm, or keeps it. */
export class NuclearWeapons extends Strategy {
  #game: Game;

  constructor(game: Game) {
    super(game.rules);

    this.#game = game;
  }

  handles(action: PlayerAction): boolean {
    return (
      isUnitAction(action) &&
      !isHuman(action.player(), this.#game.clients) &&
      blastOf(action.value()) !== null
    );
  }

  attempt(action: PlayerAction): boolean {
    const unit = action.value() as Unit,
      target = targetFor(unit, this.#game);

    return (
      (target !== null && giveOrder(unit, target, NuclearAttack)) ||
      giveOrder(unit, unit.tile(), NoOrders)
    );
  }
}

export default NuclearWeapons;
