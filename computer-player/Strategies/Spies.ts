import { GoTo, Move, NoOrders } from '../../unit/Actions';
import {
  bestMission,
  isReady,
  marksOf,
  placeOfWork,
  waysIn,
} from '../lib/spies';
import { carryOut, isSpy, offersFor } from '../../espionage/lib/spies';
import { BlockedTargets } from '@civ-clone/base-strategy-great-person/Strategies/walking';
import City from '@civ-clone/core-city/City';
import { Game } from '@civ-clone/core-game';
import Player from '@civ-clone/core-player/Player';
import PlayerAction from '@civ-clone/core-player/PlayerAction';
import Strategy from '@civ-clone/core-strategy/Strategy';
import Unit from '@civ-clone/core-unit/Unit';
import giveOrder from '@civ-clone/base-strategy-ai/lib/Unit/giveOrder';
import isHuman from '@civ-clone/base-difficulty/lib/isHuman';
import isUnitAction from '@civ-clone/base-strategy-ai/Strategies/lib/isUnitAction';

/**
 * What a computer player's spies do: each goes to a city of somebody there's enough to spend on, lies low there, and then
 *  does the best that can be paid for, no two against the same player while there's somebody else to. With nobody to
 *  spy on, they wait at home, where they catch others'.
 */
export class Spies extends Strategy {
  #blocked = new BlockedTargets<City>();
  #game: Game;
  /** Whom each was sent to spy on. */
  #marks = new WeakMap<Unit, Player>();

  constructor(game: Game) {
    super(game.rules);

    this.#game = game;
  }

  handles(action: PlayerAction): boolean {
    return (
      isUnitAction(action) &&
      isSpy(action.value()) &&
      !isHuman(action.player(), this.#game.clients)
    );
  }

  /** Has `spy` do the best there is to do here, if they've waited for it, or wait. */
  private work(spy: Unit): boolean {
    const on = placeOfWork(spy, this.#game)!,
      best =
        isReady(spy, this.#game) && offersFor(spy, this.#game).length > 0
          ? bestMission(spy, on, this.#game)
          : null;

    if (best === null) {
      return giveOrder(spy, spy.tile(), NoOrders);
    }

    carryOut(spy, best.mission, best.target, this.#game);

    return true;
  }

  /** Who's worth it, for `spy`: whoever they were sent to before, and those fewest of the others are at. */
  private marksFor(spy: Unit): Player[] {
    const last = this.#marks.get(spy) ?? null,
      others = [...this.#game.units.getByPlayer(spy.player())]
        .filter((unit) => unit !== spy && !unit.destroyed() && isSpy(unit))
        .map((unit) => this.#marks.get(unit)),
      at = (mark: Player): number =>
        mark === last ? -1 : others.filter((other) => other === mark).length;

    return marksOf(spy.player(), this.#game).sort(
      (one, other) => at(one) - at(other)
    );
  }

  /** Has `spy` go to `city`. */
  private send(spy: Unit, city: City): boolean {
    const here = spy.tile(),
      there = city.tile(),
      isSent = giveOrder(spy, there, there.isNeighbourOf(here) ? Move : GoTo);

    this.#blocked.note(spy, city, spy.tile() === here);

    return isSent;
  }

  /** The nearest of their own cities that `spy` can get back to, where they aren't in one. */
  private wayHome(spy: Unit): City[] {
    return this.#game.cities.getByTile(spy.tile())?.player() === spy.player()
      ? []
      : waysIn(spy, spy.player(), this.#game);
  }

  attempt(action: PlayerAction): boolean {
    const spy = action.value() as Unit,
      here = spy.tile();

    if (placeOfWork(spy, this.#game) !== null) {
      return this.work(spy);
    }

    const ways = [
      ...this.marksFor(spy).flatMap((mark) =>
        waysIn(spy, mark, this.#game).map((city): [City, Player | null] => [
          city,
          mark,
        ])
      ),
      ...this.wayHome(spy).map((city): [City, null] => [city, null]),
    ];

    return (
      ways
        .filter(([city]) => !this.#blocked.dropped(spy, city))
        .slice(0, 1)
        .some(([city, mark]) => {
          if (mark === null) {
            this.#marks.delete(spy);
          } else {
            this.#marks.set(spy, mark);
          }

          return this.send(spy, city);
        }) || giveOrder(spy, here, NoOrders)
    );
  }
}

export default Spies;
