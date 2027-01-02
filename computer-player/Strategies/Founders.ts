import { GoTo, Move } from '../../unit/Actions';
import City from '@civ-clone/core-city/City';
import CityImprovement from '@civ-clone/core-city-improvement/CityImprovement';
import { ConstructBuilding } from '../../great-people/Actions/ConstructBuilding';
import { Game } from '@civ-clone/core-game';
import PlayerAction from '@civ-clone/core-player/PlayerAction';
import Strategy from '@civ-clone/core-strategy/Strategy';
import Unit from '@civ-clone/core-unit/Unit';
import { branchWorth } from '../lib/branches';
import { buildable } from '../../great-people/lib/construct';
import { citiesWith } from '../../religion/lib/religions';
import { corporationCalled } from '../../corporations/corporationTable';
import giveOrder from '@civ-clone/base-strategy-ai/lib/Unit/giveOrder';
import isHuman from '@civ-clone/base-difficulty/lib/isHuman';
import isUnitAction from '@civ-clone/base-strategy-ai/Strategies/lib/isUnitAction';
import { knownBuilding } from '../../buildings/buildingTable';
import { religionCalled } from '../../religion/religionTable';
import { unitEntry } from '../../unit/unitTable';

/** What a shrine or a headquarters has to bring in a turn to be worth a great person, in about as much as a gold is worth. */
export const WORTH_ONE = 5;

/** What the world can have only one of, that brings in more the more cities are won over. */
interface Foundation {
  building: typeof CityImprovement;
  city: City;
  worth: number;
}

/**
 * A computer player has a great person put up a shrine for a religion that's in cities enough, or a corporation's
 *  headquarters once its branches would do well, and has them go to where it's to stand. What else they could put up, they
 *  don't.
 */
export class Founders extends Strategy {
  #game: Game;

  constructor(game: Game) {
    super(game.rules);

    this.#game = game;
  }

  /** What `building` would bring in a turn, were it in `city`, or nothing for what this has no say in. */
  private worthOf(building: typeof CityImprovement, city: City): number {
    const { foundsCorporation, globalReligionCommerce } =
      knownBuilding(building)!.entry;

    return globalReligionCommerce !== undefined
      ? citiesWith(religionCalled(globalReligionCommerce), this.#game)
      : foundsCorporation !== undefined
      ? this.#game.cities
          .getByPlayer(city.player())
          .reduce(
            (total, other) =>
              total +
              Math.max(
                0,
                branchWorth(
                  other,
                  corporationCalled(foundsCorporation),
                  this.#game,
                  true
                )
              ),
            0
          )
      : 0;
  }

  /** The best of them all for `unit` to see to, and where it's as good in several places, the nearest. */
  private bestFor(unit: Unit): Foundation | null {
    const land = this.#game.landMasses.getByTile(unit.tile());

    return (
      this.#game.cities
        .getByPlayer(unit.player())
        .filter((city) => this.#game.landMasses.getByTile(city.tile()) === land)
        .flatMap((city) =>
          buildable(unit, city, this.#game).map(
            (building): Foundation => ({
              building,
              city,
              worth: this.worthOf(building, city),
            })
          )
        )
        .filter(({ worth }) => worth >= WORTH_ONE)
        .sort(
          (one, other) =>
            other.worth - one.worth ||
            one.city.tile().distanceFrom(unit.tile()) -
              other.city.tile().distanceFrom(unit.tile())
        )[0] ?? null
    );
  }

  handles(action: PlayerAction): boolean {
    return (
      isUnitAction(action) &&
      !isHuman(action.player(), this.#game.clients) &&
      unitEntry(action.value())?.buildings !== undefined
    );
  }

  attempt(action: PlayerAction): boolean {
    const unit = action.value() as Unit,
      here = unit.tile(),
      best = this.bestFor(unit);

    if (best === null) {
      return false;
    }

    const there = best.city.tile();

    if (there !== here) {
      return giveOrder(unit, there, there.isNeighbourOf(here) ? Move : GoTo);
    }

    unit
      .actions()
      .find(
        (each): each is ConstructBuilding => each instanceof ConstructBuilding
      )
      ?.perform(best.building);

    return unit.destroyed();
  }
}

export default Founders;
