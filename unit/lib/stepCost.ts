import { KnownRoute, knownRoute } from '../../improvements/improvementTable';
import { isHill, riverBetween } from '../../world/lib/onTile';
import { isPromoted, promoted } from './modifiers';
import { Game } from '@civ-clone/core-game';
import { Land } from '../Types';
import Player from '@civ-clone/core-player/Player';
import Tile from '@civ-clone/core-world/Tile';
import Unit from '@civ-clone/core-unit/Unit';
import { defines } from '../../tables/defines';
import { growingOn } from '../../improvements/lib/canHave';
import { isEnemyLand } from './territory';
import { promotionEntriesOf } from '../../promotions/promotionTable';
import { advanceOf, advanceTable } from '../../science/advanceTable';
import { terrainEntry } from '../../world/terrainTable';
import { unitEntry } from '../unitTable';

export type StepGame = Pick<
  Game,
  | 'interactions'
  | 'playerResearch'
  | 'terrainFeatures'
  | 'tileImprovements'
  | 'unitImprovements'
>;

const bridging = advanceTable
    .filter(({ entry }) => entry.bridgeBuilding)
    .map(({ advance }) => advance),
  knows = (
    player: Player,
    advance: (typeof bridging)[number],
    { playerResearch }: StepGame
  ): boolean => playerResearch.getByPlayer(player).completed(advance);

// The road on `tile` that `unit` has the use of. An enemy's is no use but to those trained for it.
const routeFor = (
  unit: Unit,
  tile: Tile,
  game: StepGame
): KnownRoute | null => {
  const route =
    game.tileImprovements
      .getByTile(tile)
      .map(knownRoute)
      .find((known) => known !== null) ?? null;

  return route !== null &&
    isEnemyLand(tile, unit.player(), game) &&
    !isPromoted(unit, 'enemyRoute', game)
    ? null
    : route;
};

/** What the ground costs: what grows there, or what it is, and more on a hill, but never more than all `unit` has in a turn. */
const groundCost = (unit: Unit, to: Tile, game: StepGame): number => {
  if (unitEntry(unit)?.ignoreTerrainCost) {
    return 1;
  }

  const growing = growingOn(game, to),
    hill = isHill(to, game.terrainFeatures),
    rough = Math.max(1, (growing ?? terrainEntry(to.terrain()))?.movement ?? 1),
    cost = Math.max(
      1,
      rough +
        (hill ? defines.HILLS_EXTRA_MOVEMENT : 0) -
        promoted(unit, 'moveDiscountChange', game)
    ),
    atHome =
      cost > 1 &&
      promotionEntriesOf(unit, game).some(
        ({ featureDoubleMoves, hillsDoubleMove }) =>
          (hill && hillsDoubleMove) ||
          (growing !== null && featureDoubleMoves?.[growing.key])
      );

  return Math.min(cost, unit.movement().value()) / (atHome ? 2 : 1);
};

/** What a step along a road costs, or `null` where there's none to follow: no further over a river until it's bridged. */
const routeCost = (
  unit: Unit,
  from: Tile,
  to: Tile,
  game: StepGame
): number | null => {
  const ends = [to, from].map((tile) => routeFor(unit, tile, game));

  if (
    !ends.every((route): route is KnownRoute => route !== null) ||
    (riverBetween(from, to, game.terrainFeatures) &&
      !bridging.some((advance) => knows(unit.player(), advance, game)))
  ) {
    return null;
  }

  const worst = (of: (route: KnownRoute) => number): number =>
    Math.max(...ends.map(of)) / defines.MOVE_DENOMINATOR;

  return Math.min(
    worst(
      ({ entry }) =>
        entry.movement +
        Object.entries(entry.techMovementChanges ?? {}).reduce(
          (total, [advance, change]) =>
            total +
            (knows(unit.player(), advanceOf(advance), game) ? change : 0),
          0
        )
    ),
    // However far it goes in a turn, a unit gets as far as any other by rail.
    worst(({ entry }) => entry.flatMovement * unit.movement().value())
  );
};

/** What it costs `unit` to go from `from` to `to`, beside it, in moves. */
export const stepCost = (
  unit: Unit,
  from: Tile,
  to: Tile,
  game: StepGame
): number =>
  !(unit instanceof Land) || to.isWater()
    ? 1
    : from.isWater()
    ? // Ashore, which takes the whole turn.
      unit.movement().value()
    : Math.min(
        groundCost(unit, to, game),
        routeCost(unit, from, to, game) ?? Infinity
      );

export default stepCost;
