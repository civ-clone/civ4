import { Move, NoOrders } from '../../unit/Actions';
import {
  GUARDS_TO_SETTLE,
  guardsOn,
  hasFounders,
  isGuard,
  sendsFounders,
} from '../lib/guards';
import { citySiteWorth } from '@civ-clone/base-strategy-ai/Rules/CitySite';
import FoundsCities from '@civ-clone/base-unit-trait-founds-cities/FoundsCities';
import { Game } from '@civ-clone/core-game';
import { isForSiege } from '../lib/sieges';
import Player from '@civ-clone/core-player/Player';
import PlayerAction from '@civ-clone/core-player/PlayerAction';
import Settling from '../lib/Settling';
import Strategy from '@civ-clone/core-strategy/Strategy';
import Tile from '@civ-clone/core-world/Tile';
import Unit from '@civ-clone/core-unit/Unit';
import giveOrder from '@civ-clone/base-strategy-ai/lib/Unit/giveOrder';
import isBarbarian from '@civ-clone/base-civilization-barbarian/isBarbarian';
import isHuman from '@civ-clone/base-difficulty/lib/isHuman';
import isUnitAction from '@civ-clone/base-strategy-ai/Strategies/lib/isUnitAction';

const isComputer = (player: Player, { clients }: Pick<Game, 'clients'>) =>
  !isHuman(player, clients) && !isBarbarian(player);

/**
 * How a computer player's Settlers get to where they're going with the beasts about: somebody waits with them in the city
 *  they come from, goes along a step behind, and stays to hold the city they found.
 */
export class Escorts extends Strategy {
  #game: Game;
  #settling: Settling;

  constructor(game: Game) {
    super(game.rules);

    this.#game = game;
    this.#settling = new Settling(game);
  }

  handles(action: PlayerAction): boolean {
    return (
      isUnitAction(action) &&
      isGuard(action.value()) &&
      isComputer(action.player(), this.#game)
    );
  }

  /** Has one who's needed to go with Settlers wait for them, rather than see to anything else. */
  attempt(action: PlayerAction): boolean {
    const unit = action.value() as Unit,
      player = unit.player(),
      tile = unit.tile(),
      city = this.#game.cities.getByTile(tile),
      others = guardsOn(tile, player, this.#game).filter(
        (guard) => guard !== unit && !guard.active()
      ).length;

    if (
      city === null
        ? others > 0 || !hasFounders(tile, player, this.#game)
        : others >= GUARDS_TO_SETTLE ||
          !(
            sendsFounders(city, this.#game) ||
            this.#settling.wantsToSettle(city)
          )
    ) {
      return false;
    }

    // One of those who stay does, and the siege counts on the rest.
    if (city !== null && isForSiege(unit, this.#game)) {
      return false;
    }

    // It keeps its moves, to go when they do (`follow`).
    unit.setActive(false);

    return true;
  }
}

/** Whether `tile` is as good a site for `player`'s next city as any within two of it. */
const isBestNear = (tile: Tile, player: Player, game: Game): boolean => {
  const worth = (site: Tile): number =>
      citySiteWorth(game.rules, player, site)?.worth ?? 0,
    here = worth(tile);

  return (
    here > 0 &&
    tile
      .getSurroundingArea(2)
      .entries()
      .every((near) => worth(near) <= here)
  );
};

/** Sends one of the guards left where `founders` came from after them, unless they have one or that leaves a city with none. */
export const follow = (founders: Unit, from: Tile, game: Game): void => {
  const player = founders.player(),
    to = founders.tile();

  if (
    !founders.hasTrait(FoundsCities) ||
    !isComputer(player, game) ||
    to.isWater() ||
    guardsOn(to, player, game).length > 0
  ) {
    return;
  }

  const guards = guardsOn(from, player, game),
    [guard] = guards
      .filter((unit) => unit.moves().value() > 0)
      .sort((a, b) => b.defence().value() - a.defence().value());

  if (
    guard === undefined ||
    (game.cities.getByTile(from) !== null && guards.length < GUARDS_TO_SETTLE)
  ) {
    return;
  }

  guard.activate();

  // Settlers go further in a turn than most who'd go with them, and would otherwise be alone at the end of each. But not
  //  where they look to have been going, as with no moves left they'd not found a city until the next.
  if (
    giveOrder(guard, to, Move) &&
    guard.moves().value() <= 0 &&
    !isBestNear(to, player, game)
  ) {
    giveOrder(founders, to, NoOrders);
  }
};

export default Escorts;
