import City from '@civ-clone/core-city/City';
import { CitySiteWorth } from '@civ-clone/base-strategy-ai/Rules/CitySite';
import { Food } from '../../world/Yields';
import { GUARDS_TO_SETTLE, guardsOn, knows } from './guards';
import FoundsCities from '@civ-clone/base-unit-trait-founds-cities/FoundsCities';
import { Game } from '@civ-clone/core-game';
import Player from '@civ-clone/core-player/Player';
import { Settlers } from '../../unit/Units';
import Tile from '@civ-clone/core-world/Tile';
import civilizations from '@civ-clone/base-game-end/lib/civilizations';
import { holderOf } from '@civ-clone/core-territory/TileOwner';
import { reduceYield } from '@civ-clone/core-yield/lib/reduceYields';
import { resourceKnownTo } from '../../resources/lib/resourceOn';
import { siteWorth } from '../../world/lib/startTiles';
import { spareShare } from './means';
import { worldSizeOf } from '../../world/lib/worldSize';

/** What a site's tiles come to, at the least: about half of them good ones. */
export const ENOUGH = 70;

/** What a resource to be had is worth to a site besides what it grows. */
export const RESOURCE = 12;

/** What's within another city's reach already is worth this much of what it would be. */
export const SHARED = 0.3;

/** How large a city is before it stops growing for Settlers' sake. */
export const SETTLING_SIZE = 2;

/** And once there are others: it makes the next ones sooner for having grown. */
export const LATER_SIZE = 3;

/** The least of its commerce a player has over after its costs for it to take on another city, past its first few. */
export const SPARE = 0.5;

/** How many cities anybody founds, whatever they cost. */
const FIRST_FEW = 3;

/** How many times as many cities as the size of the world is meant for they stop at. */
const MOST = 2;

/** Where and how fast the computer players settle, for one game. */
export class Settling {
  #areas: WeakMap<Tile, [reach: Tile[], near: Tile[]]> = new WeakMap();
  #game: Game;

  constructor(game: Game) {
    this.#game = game;
  }

  private areaOf(tile: Tile): [Tile[], Tile[]] {
    const known = this.#areas.get(tile);

    if (known !== undefined) {
      return known;
    }

    const area: [Tile[], Tile[]] = [
      tile.getSurroundingArea(2).entries(),
      tile.getSurroundingArea(4).entries(),
    ];

    this.#areas.set(tile, area);

    return area;
  }

  /** How good a place `tile` is for a city of `player`'s, or `null` for one no city should be. */
  site(player: Player, tile: Tile): CitySiteWorth | null {
    const holder = tile.isLand() ? holderOf(tile) : undefined;

    if (holder === undefined || (holder !== null && holder !== player)) {
      return null;
    }

    const land = siteWorth(tile, this.#game);

    if (land < ENOUGH) {
      return null;
    }

    const [reach, near] = this.areaOf(tile),
      cities = near.filter(
        (other) =>
          this.#game.cities.getByTile(other) && knows(player, other, this.#game)
      ),
      free = reach.filter(
        (other) =>
          !cities.some((city) => city.distanceFrom(other) <= 2) &&
          [null, player].includes(holderOf(other))
      ),
      share = free.length / reach.length,
      worth =
        land * (share + (1 - share) * SHARED) +
        free.filter(
          (other) =>
            resourceKnownTo(other, player, this.#game) &&
            knows(player, other, this.#game)
        ).length *
          RESOURCE;

    return worth < ENOUGH ? null : { worth, crowded: false };
  }

  /** Whether `player` can do with another city: they have few, or keep enough of what the rest make. */
  roomToGrow(player: Player): boolean {
    const cities = this.#game.cities.getByPlayer(player),
      { targetNumCities } = worldSizeOf(this.#game.landMasses);

    return (
      cities.length < FIRST_FEW ||
      (cities.length < targetNumCities * MOST &&
        spareShare(player, this.#game) >= SPARE)
    );
  }

  /** Workers for each city: one at the start, before there's anybody to join them. */
  workersWanted(player: Player): number {
    return Math.max(1, this.#game.cities.getByPlayer(player).length);
  }

  /** Whether `city` builds Settlers before anything else, and has somebody to go with them. */
  settlersFirst(city: City): boolean {
    return (
      this.wantsToSettle(city) &&
      guardsOn(city.tile(), city.player(), this.#game).length >=
        GUARDS_TO_SETTLE
    );
  }

  /** Whether it would: it's large enough, with few enough of them about already. */
  wantsToSettle(city: City): boolean {
    const player = city.player(),
      cities = this.#game.cities.getByPlayer(player),
      founders = this.#game.units
        .getByPlayer(player)
        .filter((unit) => unit.hasTrait(FoundsCities)).length,
      onOrder = cities.filter(
        (other) =>
          other !== city &&
          (this.#game.cityBuilds
            .getByCity(other)
            .building()
            ?.item() as unknown) === Settlers
      ).length;

    return (
      // Whoever an add-on keeps out of the contest for the world, as a city state, has the city it wants.
      civilizations([player], this.#game.rules).length > 0 &&
      founders + onOrder < 1 + Math.floor(cities.length / 4) &&
      this.#game.cityGrowth.getByCity(city).size() >=
        (cities.length > 1 ? LATER_SIZE : SETTLING_SIZE) &&
      reduceYield(city.yields(), Food) >= 0 &&
      this.roomToGrow(player)
    );
  }
}

export default Settling;
