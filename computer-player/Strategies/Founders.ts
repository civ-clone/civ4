import BeforeTurn from '@civ-clone/core-strategy-ai-client/PlayerActions/BeforeTurn';
import City from '@civ-clone/core-city/City';
import CityImprovement from '@civ-clone/core-city-improvement/CityImprovement';
import { ConstructBuilding } from '../../great-people/Actions/ConstructBuilding';
import { Game } from '@civ-clone/core-game';
import PlayerAction from '@civ-clone/core-player/PlayerAction';
import Strategy from '@civ-clone/core-strategy/Strategy';
import Unit from '@civ-clone/core-unit/Unit';
import Player from '@civ-clone/core-player/Player';
import {
  BlockedTargets,
  canReach,
  standDown,
  walkTowards,
} from '@civ-clone/base-strategy-great-person/Strategies/walking';
import { branchGain } from '../lib/branches';
import { buildable } from '../../great-people/lib/construct';
import { citiesWith } from '../../religion/lib/religions';
import { corporationCalled } from '../../corporations/corporationTable';
import isHuman from '@civ-clone/base-difficulty/lib/isHuman';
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
 * As its turn begins, before anything else is asked of them, a computer player has a great person put up a shrine for a
 *  religion that's in cities enough, or a corporation's headquarters once its branches would do well, and has them walk to
 *  where it's to stand. What else they could put up, they don't. One held up for too long on the way gives it up.
 */
export class Founders extends Strategy {
  #blocked = new BlockedTargets<typeof CityImprovement>();
  #found = new WeakMap<Unit, [turn: number, best: Foundation | null]>();
  #game: Game;

  constructor(game: Game) {
    super(game.rules);

    this.#game = game;
  }

  /**
   * What `building` would bring in `player` a turn, by the city it'd stand in, or nothing for what this has no say in: a
   *  corporation opens where it's founded, whether or not it does well there.
   */
  private worthOf(
    building: typeof CityImprovement,
    player: Player
  ): (city: City) => number {
    const { foundsCorporation, globalReligionCommerce } =
      knownBuilding(building)!.entry;

    if (globalReligionCommerce !== undefined) {
      const worth = citiesWith(
        religionCalled(globalReligionCommerce),
        this.#game
      );

      return () => worth;
    }

    if (foundsCorporation === undefined) {
      return () => 0;
    }

    const corporation = corporationCalled(foundsCorporation),
      gains = new Map(
        this.#game.cities
          .getByPlayer(player)
          .map((city) => [
            city,
            branchGain(player, city, corporation, this.#game, true),
          ])
      ),
      total = [...gains.values()].reduce(
        (sum, gain) => sum + Math.max(0, gain),
        0
      );

    return (city) => total + Math.min(0, gains.get(city)!);
  }

  /** The best of them all for `unit` to see to, and where it's as good in several places, the one they were on their way to, or else the nearest. */
  private bestFor(unit: Unit): Foundation | null {
    const player = unit.player(),
      worths = new Map<typeof CityImprovement, (city: City) => number>(),
      last = this.#found.get(unit)?.[1]?.city,
      distanceTo = ({ city }: Foundation): number =>
        city.tile().distanceFrom(unit.tile());

    return (
      this.#game.cities
        .getByPlayer(player)
        .filter((city) => canReach(unit, city.tile(), this.#game))
        .flatMap((city) =>
          buildable(unit, city, this.#game).map((building): Foundation => {
            const worth =
              worths.get(building) ?? this.worthOf(building, player);

            worths.set(building, worth);

            return { building, city, worth: worth(city) };
          })
        )
        .filter(
          ({ building, worth }) =>
            worth >= WORTH_ONE && !this.#blocked.dropped(unit, building)
        )
        .sort(
          (one, other) =>
            other.worth - one.worth ||
            Number(other.city === last) - Number(one.city === last) ||
            distanceTo(one) - distanceTo(other)
        )[0] ?? null
    );
  }

  /** The same, worked out once a turn, and again once it can't be done any more. */
  private targetFor(unit: Unit): Foundation | null {
    const turn = this.#game.turn.value(),
      [when, known] = this.#found.get(unit) ?? [null, null];

    if (
      when === turn &&
      (known === null ||
        (!known.city.destroyed() &&
          known.city.player() === unit.player() &&
          !this.#blocked.dropped(unit, known.building) &&
          buildable(unit, known.city, this.#game).includes(known.building)))
    ) {
      return known;
    }

    const best = this.bestFor(unit);

    this.#found.set(unit, [turn, best]);

    return best;
  }

  /** Whether `unit` is a computer player's with something to put up, there or on the way: so nothing else is to use it. */
  wants(unit: Unit): boolean {
    return (
      !unit.destroyed() &&
      unitEntry(unit)?.buildings !== undefined &&
      !isHuman(unit.player(), this.#game.clients) &&
      this.targetFor(unit) !== null
    );
  }

  handles(action: PlayerAction): boolean {
    return action instanceof BeforeTurn;
  }

  /** Has `unit` see to what's best, or go there, and wait there for the rest of the turn. Says whether anything came of it. */
  private send(unit: Unit): boolean {
    // Somebody else may just have seen to it.
    const target = this.targetFor(unit);

    if (target === null) {
      return false;
    }

    const { building, city } = target,
      hasMoved = walkTowards(unit, city.tile(), this.#game),
      isThere = unit.tile() === city.tile();

    if (this.#blocked.note(unit, building, !hasMoved && !isThere)) {
      return hasMoved;
    }

    if (isThere) {
      unit
        .actions()
        .find(
          (each): each is ConstructBuilding => each instanceof ConstructBuilding
        )
        ?.perform(building);
    }

    return unit.destroyed() || standDown(unit, this.#game) || hasMoved;
  }

  attempt(action: PlayerAction): boolean {
    return (
      this.handles(action) &&
      [...this.#game.units.getByPlayer(action.player())]
        .filter((unit) => this.wants(unit))
        .map((unit) => this.send(unit))
        .includes(true)
    );
  }
}

export default Founders;
