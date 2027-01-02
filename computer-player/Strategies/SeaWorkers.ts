import { GoTo, Move, NoOrders } from '../../unit/Actions';
import { Game } from '@civ-clone/core-game';
import PlayerAction from '@civ-clone/core-player/PlayerAction';
import SeaWork from '../lib/SeaWork';
import Strategy from '@civ-clone/core-strategy/Strategy';
import { WorkBoat } from '../../unit/Units';
import giveOrder from '@civ-clone/base-strategy-ai/lib/Unit/giveOrder';
import isHuman from '@civ-clone/base-difficulty/lib/isHuman';
import isUnitAction from '@civ-clone/base-strategy-ai/Strategies/lib/isUnitAction';

/** What a computer player's Work Boats do: each goes to the nearest of its cities' waters with something in them, and stays for good. */
export class SeaWorkers extends Strategy {
  #game: Game;
  #work: SeaWork;

  constructor(game: Game) {
    super(game.rules);

    this.#game = game;
    this.#work = new SeaWork(game);
  }

  handles(action: PlayerAction): boolean {
    return (
      isUnitAction(action) &&
      action.value() instanceof WorkBoat &&
      !isHuman(action.player(), this.#game.clients)
    );
  }

  attempt(action: PlayerAction): boolean {
    const boat = action.value(),
      here = boat.tile();

    return (
      this.#work
        .sites(boat.player())
        .sort(
          ({ tile }, { tile: other }) =>
            tile.distanceFrom(here) - other.distanceFrom(here)
        )
        .some(({ job, tile }) =>
          tile === here
            ? giveOrder(boat, here, job)
            : giveOrder(boat, tile, tile.isNeighbourOf(here) ? Move : GoTo)
        ) || giveOrder(boat, here, NoOrders)
    );
  }
}

export default SeaWorkers;
