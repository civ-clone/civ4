import { Amounts, natureOf } from '../../../world/Rules/Tile/yield';
import { Food, Production, Trade } from '../../../world/Yields';
import { civicsOf } from '../../../civics/lib/civics';
import {
  KnownImprovement,
  knownImprovement,
  knownRoute,
} from '../../improvementTable';
import Effect from '@civ-clone/core-rule/Effect';
import { Game } from '@civ-clone/core-game';
import Player from '@civ-clone/core-player/Player';
import Tile from '@civ-clone/core-world/Tile';
import { Yield as TileYield } from '@civ-clone/core-world/Rules/Yield';
import Yield from '@civ-clone/core-yield/Yield';
import { advanceOf } from '../../../science/advanceTable';
import { hasIrrigation } from '../../lib/irrigation';
import { isRiverSide } from '../../../world/lib/onTile';
import { resourceKnownTo } from '../../../resources/lib/resourceOn';

type Changes = Partial<Amounts>;

/** What the improvement adds to `tile` for `player`: its own, and for a river, water, a road, what they know and a resource that they can see. */
export const improvementAdds = (
  game: Game,
  tile: Tile,
  { entry }: KnownImprovement,
  player: Player | null
): Amounts => {
  const resource = resourceKnownTo(tile, player, game)?.entry.key,
    road = game.tileImprovements
      .getByTile(tile)
      .map((other) => knownRoute(other)?.entry.key)
      .find((key) => key !== undefined),
    changes: (Changes | undefined)[] = [
      entry.yieldChanges,
      isRiverSide(tile, game.terrainFeatures)
        ? entry.riverSideYieldChange
        : undefined,
      entry.irrigatedYieldChange && hasIrrigation(game, tile)
        ? entry.irrigatedYieldChange
        : undefined,
      ...(entry.routeYieldChanges ?? [])
        .filter(({ routeType }) => routeType === road)
        .map(({ routeYields }) => routeYields),
      ...(entry.techYieldChanges ?? [])
        .filter(
          ({ prereqTech }) =>
            player !== null &&
            game.playerResearch
              .getByPlayer(player)
              .completed(advanceOf(prereqTech))
        )
        .map(({ techYields }) => techYields),
      ...(player === null
        ? []
        : civicsOf(player, game).flatMap(({ improvementYieldChanges }) =>
            (improvementYieldChanges ?? [])
              .filter(({ improvementType }) => improvementType === entry.key)
              .map(({ improvementYields }) => improvementYields)
          )),
      ...(entry.bonusTypeStructs ?? [])
        .filter(({ bonusType }) => bonusType === resource)
        .map(({ yieldChanges }) => yieldChanges),
    ],
    total = (kind: keyof Amounts): number =>
      changes.reduce((sum, change) => sum + (change?.[kind] ?? 0), 0);

  return {
    food: total('food'),
    production: total('production'),
    commerce: total('commerce'),
  };
};

export const getRules = (game: Game): TileYield[] => [
  new TileYield(
    'civ4-improvements:tile/yield/improvement',
    new Effect((tile: Tile, player: Player | null): Yield[] =>
      game.tileImprovements.getByTile(tile).flatMap((improvement) => {
        const known = knownImprovement(improvement);

        if (known === null) {
          return [];
        }

        const { commerce, food, production } = improvementAdds(
          game,
          tile,
          known,
          player
        );

        // Together they never make less than nothing: a Workshop on fallout has no food to take.
        const nature =
          Math.min(food, production, commerce) < 0
            ? natureOf(
                tile,
                game.terrainFeatures,
                resourceKnownTo(tile, player, game)?.entry.yieldChanges
              )
            : null;

        return (
          [
            [Food, Math.max(food, -(nature?.food ?? 0))],
            [Production, Math.max(production, -(nature?.production ?? 0))],
            [Trade, Math.max(commerce, -(nature?.commerce ?? 0))],
          ] as [new (value: number, provider?: string) => Yield, number][]
        )
          .filter(([, value]) => Math.abs(value) > 0)
          .map(
            ([YieldType, value]) =>
              new YieldType(value, improvement.constructor.name)
          );
      })
    )
  ),
];

export default getRules;
