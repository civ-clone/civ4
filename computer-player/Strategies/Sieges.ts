import {
  Attack,
  CaptureCity,
  GoTo,
  Move,
  NoOrders,
  SneakAttack,
} from '../../unit/Actions';
import {
  FAIR_CHANCE,
  FEWEST,
  LINGER,
  Siege,
  areEnough,
  canGo,
  canSetOut,
  chanceAgainst,
  foesOn,
  gatheredAround,
  gatheredOn,
  giveUp,
  holding,
  isBattery,
  isBeside,
  isFree,
  isHopeless,
  isOpen,
  isReady,
  isSiegeEngine,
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

/** The chance at which a soldier takes on somebody it comes across. */
export const GOOD_CHANCE = 0.65;

/** What a city may still add to its defence, in percent, once its walls have been brought down far enough. */
const LOW_WALLS = 10;

/** Attacks whoever's on `tile`, unless that would break a peace: a sneak attack is an attack too. */
const attack = (unit: Unit, tile: Tile): boolean =>
  !unit.actions(tile).some((action) => action instanceof SneakAttack) &&
  giveOrder(unit, tile, Attack);

/** Those beside `target` who can still fall on it this turn. */
const ready = (target: City, player: Player, game: Game): Unit[] =>
  gatheredAround(target, player, game).filter(
    (unit) => unit.active() && unit.moves().value() > 0
  );

/** Whether `target`'s walls still add much to its defence. */
const hasWalls = (target: City, game: Game): boolean =>
  cityDefence(target, true, game) > LOW_WALLS;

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

    if (unit.tile() === camp && canSetOut(siege, player, game)) {
      const where = outsideOf(siege.target, camp, player, game);

      if (where !== null) {
        setOut(siege, where, player, game);

        return march(unit, where[0]);
      }

      // It's the same for all of them: they look again next turn.
      siege.waits = game.turn.value() + 1;
    }

    return march(unit, camp);
  }

  #storms(unit: Unit, siege: Siege, player: Player): boolean {
    const game = this.#game,
      { army, camp } = siege,
      tile = siege.target.tile(),
      isThere = isBeside(unit, siege.target, game);

    // One who was too hurt to go on is one of them again.
    if (isThere) {
      army.add(unit);
    }

    // Somebody has got there first.
    if (!isFree(siege.outside!, player, game)) {
      [siege.outside, siege.way] = outsideOf(
        siege.target,
        camp.tile(),
        player,
        game
      ) ?? [null, siege.way];
    }

    const { outside } = siege;

    if (
      outside === null ||
      !isOpen(siege, player, game) ||
      isHopeless(siege, game)
    ) {
      giveUp(siege, player, game);

      return march(unit, camp.tile());
    }

    if (!army.has(unit)) {
      const gathered = gatheredOn(camp.tile(), player, game);

      if (unit.tile() !== camp.tile() || gathered.length < FEWEST) {
        return march(unit, camp.tile());
      }

      gathered.forEach((other) => army.add(other));
      siege.expected = game.turn.value() + siege.way;
    }

    if (!isThere) {
      return march(unit, outside);
    }

    if (
      holding(tile, player, game).length === 0 &&
      giveOrder(unit, tile, CaptureCity)
    ) {
      return true;
    }

    // Anywhere beside it will do, where the way to the rest is through the city.
    if (outside.isNeighbourOf(unit.tile()) && giveOrder(unit, outside, Move)) {
      return true;
    }

    this.#looks(siege, player);

    return unit.destroyed() || !unit.active()
      ? true
      : giveOrder(unit, unit.tile(), NoOrders);
  }

  /** What all those beside the city do, once a turn: bring its walls down, and then fall on it if they're enough. */
  #looks(siege: Siege, player: Player): void {
    const game = this.#game,
      turn = game.turn.value(),
      { target } = siege;

    if (siege.looked === turn) {
      return;
    }

    siege.looked = turn;
    siege.arrived ??= turn;

    if (siege.open === null) {
      this.#batter(target, player);

      if (isReady(siege, !hasWalls(target, game), game)) {
        siege.open = turn;
      }
    }

    // While what brings them down is at it, or still on its way, nobody falls on them.
    if (siege.open === null && hasWalls(target, game)) {
      if (
        [...siege.army].some((unit) => !unit.destroyed() && isBattery(unit))
      ) {
        return;
      }
    }

    if (
      areEnough(
        ready(target, player, game),
        siege,
        player,
        game,
        siege.open !== null && turn - siege.open >= LINGER
      ) &&
      this.#assault(siege, player)
    ) {
      siege.stormed = turn;

      return;
    }

    // They're mended meanwhile.
    this.#batter(target, player);
  }

  #batter(target: City, player: Player): void {
    const game = this.#game;

    ready(target, player, game)
      .filter(isBattery)
      .forEach((unit) => {
        if (
          hasWalls(target, game) &&
          holding(target.tile(), player, game).length > 0
        ) {
          giveOrder(unit, target.tile(), BombardCity);
        }
      });
  }

  /** All who are ready fall on the city in turn, while they've a fair chance: those who wear down whoever holds it first. Whether any did. */
  #assault({ target }: Siege, player: Player): boolean {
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
        return spent.size > 0;
      }

      spent.add(next.unit);

      if (others.length > 0) {
        attack(next.unit, tile);
      } else {
        giveOrder(next.unit, tile, CaptureCity);
      }
    }
  }
}

/** Calls those of `player`'s soldiers that are resting in its cities and can be spared to the siege there is, if there is one. */
export const callOut = (player: Player, game: Game): void => {
  const siege = siegeOf(player, game);

  if (siege === null) {
    return;
  }

  const walks = walkableFrom(siege.camp.tile(), game);

  game.units
    .getByPlayer(player)
    .filter(
      (unit) =>
        unit.busy() !== null &&
        game.cities.getByTile(unit.tile())?.player() === player &&
        walks.has(unit.tile()) &&
        canGo(unit, game)
    )
    .forEach((unit): void => unit.activate());
};

export default Sieges;
