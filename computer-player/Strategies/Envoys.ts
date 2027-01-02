import { GoTo, Move, NoOrders } from '../../unit/Actions';
import { isEnvoy, missionsFrom } from '../lib/missions';
import { Game } from '@civ-clone/core-game';
import { OpenBranch } from '../../corporations/Actions/OpenBranch';
import PlayerAction from '@civ-clone/core-player/PlayerAction';
import SpreadReligion from '@civ-clone/core-religion/SpreadReligion';
import Strategy from '@civ-clone/core-strategy/Strategy';
import Unit from '@civ-clone/core-unit/Unit';
import giveOrder from '@civ-clone/base-strategy-ai/lib/Unit/giveOrder';
import isHuman from '@civ-clone/base-difficulty/lib/isHuman';
import isUnitAction from '@civ-clone/base-strategy-ai/Strategies/lib/isUnitAction';
import { unitEntry } from '../../unit/unitTable';

/** What a computer player's Missionaries and Executives do: each goes to the nearest city that could do with what they bring, and waits while there's none. */
export class Envoys extends Strategy {
  #game: Game;

  constructor(game: Game) {
    super(game.rules);

    this.#game = game;
  }

  handles(action: PlayerAction): boolean {
    if (!isUnitAction(action) || isHuman(action.player(), this.#game.clients)) {
      return false;
    }

    const entry = unitEntry(action.value());

    return entry !== null && isEnvoy(entry);
  }

  attempt(action: PlayerAction): boolean {
    const unit = action.value() as Unit,
      here = unit.tile();

    return (
      missionsFrom(here, unit.player(), unitEntry(unit)!, this.#game)
        .map((city) => city.tile())
        .some((tile) =>
          tile === here
            ? giveOrder(unit, here, SpreadReligion) ||
              giveOrder(unit, here, OpenBranch)
            : giveOrder(unit, tile, tile.isNeighbourOf(here) ? Move : GoTo)
        ) || giveOrder(unit, here, NoOrders)
    );
  }
}

export default Envoys;
