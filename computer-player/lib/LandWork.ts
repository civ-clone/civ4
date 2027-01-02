import { civicsOf } from '../../civics/lib/civics';
import { holderOf } from '@civ-clone/core-territory/TileOwner';
import { Amounts, natureOf } from '../../world/Rules/Tile/yield';
import { Food, Production, Trade } from '../../world/Yields';
import {
  KnownImprovement,
  grownUp,
  improvementTable,
  knownImprovement,
  routeTable,
} from '../../improvements/improvementTable';
import { KnownJob, workerJobs } from '../../unit/workerJobs';
import Available from '@civ-clone/core-tile-improvement/Rules/Available';
import City from '@civ-clone/core-city/City';
import CityLand from '@civ-clone/base-strategy-terrain-work/lib/CityLand';
import { Game } from '@civ-clone/core-game';
import Player from '@civ-clone/core-player/Player';
import { TerrainJobValue } from '@civ-clone/base-strategy-terrain-work/lib/Unit/terrainWork';
import Tile from '@civ-clone/core-world/Tile';
import { Workers } from '../../unit/Units';
import { canImprove } from '@civ-clone/base-unit-action-rules/lib/CanImprove';
import { growingOn } from '../../improvements/lib/canHave';
import { improvementAdds } from '../../improvements/Rules/Tile/yield';
import { isDangerous } from './guards';
import isHuman from '@civ-clone/base-difficulty/lib/isHuman';
import { isRouteJob } from '@civ-clone/base-strategy-terrain-work/Rules/TerrainWorkSite';
import { jobWork } from '../../unit/lib/work';
import { reduceYield } from '@civ-clone/core-yield/lib/reduceYields';
import { resourceKnownTo } from '../../resources/lib/resourceOn';
import { roomFor } from './room';

/** What a point of food, one of production and one of commerce are worth to a city. */
export type Weights = Required<Amounts>;

/** What joining a resource to the cities is worth, by an improvement that makes it of use or a road to it. */
export const RESOURCE = 6;

/** What improving a tile no citizen works yet is worth, against one that is worked. */
export const UNWORKED = 0.5;

/** How much more one improvement has to be worth than another for it to take its place. */
export const WORTH_CHANGING = 3;

/** How much of a job a worker does in a turn. */
const WORK_A_TURN = 100;

/** What `city` is short of: food while it has room to grow and hardly does, and production while it hardly builds. */
export const weightsOf = (city: City): Weights => {
  const yields = city.yields(),
    food = reduceYield(yields, Food),
    production = reduceYield(yields, Production),
    room = roomFor(yields);

  return {
    food: room <= 0 ? 0.5 : food < 2 ? 3 : food < 4 ? 2 : 1,
    production: production < 5 ? 2.5 : 1.75,
    commerce: 1.25,
  };
};

const worthOf = (made: Partial<Amounts>, weights: Weights): number =>
  (Object.keys(weights) as (keyof Weights)[]).reduce(
    (total, kind) => total + (made[kind] ?? 0) * weights[kind],
    0
  );

const jobFor = new Map<KnownImprovement, KnownJob>(
  improvementTable.flatMap((known): [KnownImprovement, KnownJob][] => {
    const job = workerJobs.find(
      ({ improvement }) => improvement === known.improvement
    );

    return job === undefined ? [] : [[known, job]];
  })
);

/** What the shared computer players call a worker's action, and the job it does. */
const called = (name: string): string =>
  name.replace(/^./, (first) => first.toLowerCase());

/** The land work worth doing, for one game. */
export class LandWork {
  #best: Map<Tile, [when: string, best: [KnownImprovement, number] | null]> =
    new Map();
  #game: Game;
  #land: CityLand<Weights>;

  constructor(game: Game) {
    this.#game = game;
    this.#land = new CityLand(
      game,
      weightsOf,
      (unit) => unit instanceof Workers,
      (tile, player) => this.best(tile, player) !== null
    );
  }

  /** What `tile` is worth to somebody with `known` on it, over what it makes as nature left it. */
  private worthWith(
    tile: Tile,
    player: Player,
    known: KnownImprovement,
    weights: Weights
  ): number {
    const resource = resourceKnownTo(tile, player, this.#game)?.entry.key,
      // A Cottage is worth what it will be before long.
      grown = grownUp(known),
      now = worthOf(improvementAdds(this.#game, tile, known, player), weights),
      later = worthOf(
        improvementAdds(this.#game, tile, grown, player),
        weights
      );

    return (
      (now + later) / 2 +
      (known.entry.bonusTypeStructs?.some(
        ({ bonusTrade, bonusType }) => bonusTrade && bonusType === resource
      )
        ? RESOURCE
        : 0)
    );
  }

  /** What of `tile` goes when `job` is done there: what its trees gave. */
  private clears(tile: Tile, { build }: KnownJob, weights: Weights): number {
    const growing = growingOn(this.#game, tile);

    return growing !== null &&
      build.featureStructs?.some(
        ({ featureType, remove }) => remove && featureType === growing.key
      )
      ? worthOf(growing.yieldChanges ?? {}, weights)
      : 0;
  }

  /**
   * The improvement most worth having on `tile`, of those `player` could begin there, and how much better that is. Each of
   *  their Workers looks over all of their land, so it's worked out once a turn for each tile, and again as what's on
   *  it, whose it is, or their advances or civics change. Water that reaches it waits until the next turn.
   */
  best(tile: Tile, player: Player): [KnownImprovement, number] | null {
    const found = this.#land.cityFor(tile, player);

    if (found === null) {
      return null;
    }

    const [city, worked] = found,
      when = [
        this.#game.turn.value(),
        player.id(),
        holderOf(tile)?.id(),
        ...civicsOf(player, this.#game).map(({ key }) => key),
        city.id(),
        worked,
        this.#game.playerResearch.getByPlayer(player).complete().length,
        growingOn(this.#game, tile)?.key,
        ...this.#game.tileImprovements
          .getByTile(tile)
          .map((improvement) => improvement.id()),
      ].join(),
      known = this.#best.get(tile);

    if (known !== undefined && known[0] === when) {
      return known[1];
    }

    const best = this.bestFor(tile, player, city, worked);

    this.#best.set(tile, [when, best]);

    return best;
  }

  private bestFor(
    tile: Tile,
    player: Player,
    city: City,
    worked: boolean
  ): [KnownImprovement, number] | null {
    const weights = this.#land.weights(city),
      here =
        this.#game.tileImprovements
          .getByTile(tile)
          .map((improvement) => knownImprovement(improvement))
          .find((known) => known !== null) ?? null,
      now = here === null ? 0 : this.worthWith(tile, player, here, weights),
      available = this.#game.rules.get(Available),
      [best] = [...jobFor]
        .filter(
          ([known]) =>
            known !== here &&
            available.some((rule) =>
              rule.validate(tile, known.improvement, player)
            ) &&
            canImprove(tile, known.improvement, player, this.#game.rules)
        )
        .map(([known, job]): [KnownImprovement, number] => [
          known,
          this.worthWith(tile, player, known, weights) -
            this.clears(tile, job, weights) -
            now,
        ])
        .sort(([, a], [, b]) => b - a);

    return best === undefined || best[1] <= (here === null ? 0 : WORTH_CHANGING)
      ? null
      : [best[0], best[1] * (worked ? 1 : UNWORKED)];
  }

  private hasRoute(tile: Tile): boolean {
    return this.#game.tileImprovements
      .getByTile(tile)
      .some((improvement) =>
        routeTable.some(
          ({ improvement: Route }) => improvement instanceof Route
        )
      );
  }

  /** A resource needs a road to get to the cities, but is no use to them before it's worked. */
  private wantsRoad(tile: Tile, player: Player): boolean {
    const resource = resourceKnownTo(tile, player, this.#game)?.entry.key;

    return (
      resource !== undefined &&
      !this.hasRoute(tile) &&
      this.#game.tileImprovements
        .getByTile(tile)
        .some((improvement) =>
          knownImprovement(improvement)?.entry.bonusTypeStructs?.some(
            ({ bonusTrade, bonusType }) => bonusTrade && bonusType === resource
          )
        )
    );
  }

  /** The jobs on `tile` that are worth doing. */
  jobs(tile: Tile, player: Player): TerrainJobValue[] {
    if (
      !tile.isLand() ||
      this.#game.cities.getByTile(tile) !== null ||
      isDangerous(tile, player, this.#game)
    ) {
      return [];
    }

    const best = this.best(tile, player),
      turns = (job: KnownJob): number =>
        Math.ceil(jobWork(job.build, tile, this.#game) / WORK_A_TURN),
      jobs: TerrainJobValue[] = [];

    if (best !== null) {
      const job = jobFor.get(best[0])!;

      jobs.push({
        improvement: called(job.job.name),
        action: called(job.job.name),
        value: best[1],
        turns: turns(job),
      });
    }

    if (
      this.wantsRoad(tile, player) &&
      this.#land.cityFor(tile, player) !== null
    ) {
      jobs.push({
        improvement: 'road',
        value: RESOURCE,
        turns: turns(workerJobs.find(({ build: { key } }) => key === 'Road')!),
      });
    }

    return jobs;
  }

  /**
   * Whether a worker may do `job` on `tile` of its own accord: nothing where an enemy is near, nor what the shared
   *  computer players know of Civ1's land, nor a route before the land in use is seen to. A person's Workers on Automate may, as one with nothing it may do is
   *  handed back.
   */
  allows(tile: Tile, player: Player, job: string): boolean {
    if (isDangerous(tile, player, this.#game)) {
      return false;
    }

    if (!isRouteJob(job)) {
      return job !== 'irrigation' && job !== 'mine';
    }

    const found = this.#land.cityFor(tile, player);

    return (
      found === null ||
      isHuman(player, this.#game.clients) ||
      this.wantsRoad(tile, player) ||
      !this.#land.isWaiting(found[0])
    );
  }
}

export default LandWork;
