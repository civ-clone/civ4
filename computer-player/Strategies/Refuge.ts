import { GoTo, Move, NoOrders } from '../../unit/Actions';
import { Game } from '@civ-clone/core-game';
import Player from '@civ-clone/core-player/Player';
import PlayerAction from '@civ-clone/core-player/PlayerAction';
import Strategy from '@civ-clone/core-strategy/Strategy';
import Unit from '@civ-clone/core-unit/Unit';
import { Workers } from '../../unit/Units';
import giveOrder from '@civ-clone/base-strategy-ai/lib/Unit/giveOrder';
import { isDangerous } from '../lib/guards';
import isHuman from '@civ-clone/base-difficulty/lib/isHuman';
import isUnitAction from '@civ-clone/base-strategy-ai/Strategies/lib/isUnitAction';

/** How far Workers go for a city to hide in: to one further off, they're as well staying where they are. */
export const REFUGE_WITHIN = 4;

const needsRefuge = (unit: Unit, game: Game): boolean =>
  unit instanceof Workers && isDangerous(unit.tile(), unit.player(), game);

/** Whoever can't fight leaves their work for the nearest city when an enemy comes, and waits there until they've gone. */
export class Refuge extends Strategy {
  #game: Game;

  constructor(game: Game) {
    super(game.rules);

    this.#game = game;
  }

  handles(action: PlayerAction): boolean {
    return (
      isUnitAction(action) &&
      !isHuman(action.player(), this.#game.clients) &&
      needsRefuge(action.value(), this.#game)
    );
  }

  attempt(action: PlayerAction): boolean {
    const unit = action.value() as Unit,
      here = unit.tile(),
      [refuge] = this.#game.cities
        .getByPlayer(unit.player())
        .map((city) => city.tile())
        .filter((tile) => tile.distanceFrom(here) <= REFUGE_WITHIN)
        .sort((a, b) => a.distanceFrom(here) - b.distanceFrom(here));

    return refuge === undefined
      ? false
      : refuge === here
      ? giveOrder(unit, here, NoOrders)
      : giveOrder(unit, refuge, refuge.isNeighbourOf(here) ? Move : GoTo);
  }
}

/** Calls any of `player`'s Workers away from a job that's become dangerous. */
export const callIn = (player: Player, game: Game): void =>
  game.units
    .getByPlayer(player)
    .filter(
      (unit) =>
        unit.busy() !== null &&
        game.cities.getByTile(unit.tile()) === null &&
        needsRefuge(unit, game)
    )
    .forEach((unit): void => unit.activate());

export default Refuge;
