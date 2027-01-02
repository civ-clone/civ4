import {
  Attack,
  CaptureCity,
  GoTo,
  Move,
  NoOrders,
  SneakAttack,
} from '../../unit/Actions';
import {
  BATTERING,
  LINGER,
  Siege,
  areEnough,
  arrive,
  canGo,
  chanceAgainst,
  foesOn,
  gatheredAround,
  gatheredOn,
  giveUp,
  holding,
  isForlorn,
  isOpen,
  isOverlong,
  isSoldier,
  outsideOf,
  setOut,
  siegeOf,
  walkableFrom,
} from '../lib/sieges';
import { BombardCity } from '../../unit/BombardCity';
import City from '@civ-clone/core-city/City';
import { Game } from '@civ-clone/core-game';
import Player from '@civ-clone/core-player/Player';
import PlayerAction from '@civ-clone/core-player/PlayerAction';
import Strategy from '@civ-clone/core-strategy/Strategy';
import Tile from '@civ-clone/core-world/Tile';
import Unit from '@civ-clone/core-unit/Unit';
import { cityDefence } from '../../culture/lib/defence';
import giveOrder from '@civ-clone/base-strategy-ai/lib/Unit/giveOrder';
import isComputer from '../../diplomacy/lib/isComputer';
import isUnitAction from '@civ-clone/base-strategy-ai/Strategies/lib/isUnitAction';
import { unitEntry } from '../../unit/unitTable';

/** The chance at which a soldier takes on somebody it comes across, or the last who hold a city. */
export const GOOD_CHANCE = 0.65;

/** What a city may still add to its defence, in percent, once its walls have been brought down far enough. */
const LOW_WALLS = 10;

/** And the chance at which one goes on with an assault that has begun. */
export const FAIR_CHANCE = 0.3;

const isSiegeEngine = (unit: Unit): boolean =>
  unitEntry(unit.constructor as typeof Unit)?.combatType === 'Siege';

/** Attacks whoever's on `tile`, unless that would break a peace: a sneak attack is an attack too. */
const attack = (unit: Unit, tile: Tile): boolean =>
  !unit.actions(tile).some((action) => action instanceof SneakAttack) &&
  giveOrder(unit, tile, Attack);

/** Those beside `target` who can still fall on it this turn. */
const ready = (target: City, player: Player, game: Game): Unit[] =>
  gatheredAround(target, player, game).filter(
    (unit) => unit.active() && unit.moves().value() > 0
  );

/** Goes on to `tile`, and waits there or wherever it gets to. */
const march = (unit: Unit, tile: Tile): boolean =>
  (unit.tile() !== tile &&
    giveOrder(unit, tile, tile.isNeighbourOf(unit.tile()) ? Move : GoTo)) ||
  giveOrder(unit, unit.tile(), NoOrders);

/**
 * How a computer player's soldiers take a city: they gather in the nearest of their own, and only once there are enough
 *  go for it, together, rather than each as it's trained and to no end.
 */
export class Sieges extends Strategy {
  #game: Game;

  constructor(game: Game) {
    super(game.rules);

    this.#game = game;
  }

  handles(action: PlayerAction): boolean {
    return (
      isUnitAction(action) &&
      isSoldier(action.value(), this.#game) &&
      isComputer(action.player(), this.#game)
    );
  }

  attempt(action: PlayerAction): boolean {
    const unit = action.value() as Unit,
      player = unit.player(),
      game = this.#game;

    if (!canGo(unit, game)) {
      return false;
    }

    const siege = siegeOf(player, game);

    // Nor is it for those on other land.
    if (
      siege === null ||
      !walkableFrom(siege.camp.tile(), game).has(unit.tile())
    ) {
      return false;
    }

    return (
      this.#takesOn(unit, player) ||
      (siege.outside === null
        ? this.#gathers(unit, siege, player)
        : this.#storms(unit, siege, player))
    );
  }

  /** Whoever's in the way that it's likely to beat. A city is for all of them together. */
  #takesOn(unit: Unit, player: Player): boolean {
    const game = this.#game,
      [best] = unit
        .tile()
        .getNeighbours()
        .filter((tile) => game.cities.getByTile(tile) === null)
        .map((tile) => ({ tile, others: foesOn(tile, player, game) }))
        .filter(({ others }) => others.length > 0)
        .map(({ others, tile }) => ({
          tile,
          chance: chanceAgainst(unit, others, game),
        }))
        .filter(({ chance }) => chance >= GOOD_CHANCE)
        .sort((a, b) => b.chance - a.chance);

    return best !== undefined && attack(unit, best.tile);
  }

  #gathers(unit: Unit, siege: Siege, player: Player): boolean {
    const game = this.#game,
      camp = siege.camp.tile();

    if (
      unit.tile() === camp &&
      game.turn.value() >= siege.waits &&
      isOpen(siege, player, game) &&
      areEnough(gatheredOn(camp, player, game), siege, player, game)
    ) {
      const where = outsideOf(siege.target, camp, player, game);

      if (where !== null) {
        setOut(siege, where, game);

        return march(unit, where[0]);
      }
    }

    return march(unit, camp);
  }

  #storms(unit: Unit, siege: Siege, player: Player): boolean {
    const game = this.#game,
      { target } = siege,
      turn = game.turn.value(),
      others = holding(target.tile(), player, game);

    if (
      !isOpen(siege, player, game) ||
      (siege.stormed !== turn && isOverlong(siege, game))
    ) {
      return this.#givesUp(unit, siege, player);
    }

    // Somebody has got there first.
    if (holding(siege.outside!, player, game).length > 0) {
      [siege.outside, siege.way] = outsideOf(
        target,
        siege.camp.tile(),
        player,
        game
      ) ?? [null, siege.way];
    }

    const { outside } = siege;

    if (outside === null) {
      return this.#givesUp(unit, siege, player);
    }

    if (
      others.length === 0 &&
      target.tile().isNeighbourOf(unit.tile()) &&
      giveOrder(unit, target.tile(), CaptureCity)
    ) {
      return true;
    }

    // Those in camp who weren't there as the rest left go after them only if they're still at it.
    if (!target.tile().isNeighbourOf(unit.tile())) {
      return march(unit, outside);
    }

    // Anywhere beside it will do, where the way to the rest is through the city.
    if (outside.isNeighbourOf(unit.tile()) && giveOrder(unit, outside, Move)) {
      return true;
    }

    arrive(siege, unit, game);

    // The walls come down first, while there's anybody behind them, and the wait for that doesn't count.
    if (
      others.length > 0 &&
      siege.stormed !== turn &&
      cityDefence(target, true, game) > LOW_WALLS &&
      giveOrder(unit, target.tile(), BombardCity)
    ) {
      siege.since = turn;

      return true;
    }

    const battering =
      turn - siege.arrived! < BATTERING &&
      others.length > 0 &&
      cityDefence(target, true, game) > LOW_WALLS &&
      gatheredAround(target, player, game).some(
        (other) => (unitEntry(other)?.bombardRate ?? 0) > 0
      );

    if (
      !battering &&
      siege.stormed !== turn &&
      areEnough(ready(target, player, game), siege, player, game, LINGER)
    ) {
      siege.stormed = turn;
    }

    if (siege.stormed !== turn) {
      return isForlorn(siege, game)
        ? this.#givesUp(unit, siege, player)
        : giveOrder(unit, unit.tile(), NoOrders);
    }

    this.#assault(siege, player);

    return unit.destroyed() || !unit.active()
      ? true
      : giveOrder(unit, unit.tile(), NoOrders);
  }

  /** All who are ready fall on the city in turn, while they've a fair chance: those who wear down whoever holds it first. */
  #assault({ target }: Siege, player: Player): void {
    const game = this.#game,
      tile = target.tile(),
      spent = new Set<Unit>();

    for (;;) {
      const others = holding(tile, player, game),
        [next] = ready(target, player, game)
          .filter((unit) => !spent.has(unit))
          .map((unit) => ({
            unit,
            chance: chanceAgainst(unit, others, game),
            first: isSiegeEngine(unit) ? 1 : 0,
          }))
          .filter(({ chance, first }) => first === 1 || chance >= FAIR_CHANCE)
          .sort((a, b) => b.first - a.first || b.chance - a.chance);

      if (next === undefined || target.player() === player) {
        return;
      }

      spent.add(next.unit);

      if (others.length > 0) {
        attack(next.unit, tile);
      } else {
        giveOrder(next.unit, tile, CaptureCity);
      }
    }
  }

  #givesUp(unit: Unit, siege: Siege, player: Player): boolean {
    giveUp(siege, player, this.#game);

    return march(unit, siege.camp.tile());
  }
}

/** Calls those of `player`'s soldiers that are resting in its cities and can be spared to the siege there is, if there is one. */
export const callOut = (player: Player, game: Game): void => {
  if (siegeOf(player, game) === null) {
    return;
  }

  game.units
    .getByPlayer(player)
    .filter(
      (unit) =>
        unit.busy() !== null &&
        game.cities.getByTile(unit.tile())?.player() === player &&
        canGo(unit, game)
    )
    .forEach((unit): void => unit.activate());
};

export default Sieges;
