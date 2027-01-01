import {
  Action,
  hasMovesLeft,
  isCurrentTile,
} from '@civ-clone/core-unit/Rules/Action';
import { Air, Land } from '../../Types';
import { Pillage, RailroadTo, RoadTo } from '../../Actions';
import actionRules, {
  ActionRow,
} from '@civ-clone/base-unit-action-rules/lib/actionRules';
import { alsoIf, unitOrders } from '@civ-clone/base-unit-orders';
import { canDefend, canHurt } from '../../lib/battle';
import { isAnimal, isWild } from '../../lib/animals';
import { featureEntry } from '../../../world/terrainTable';
import {
  hidesNationality,
  partnerOn,
  peacefulHolder,
} from '../../lib/territory';
import {
  knownImprovement,
  knownRoute,
} from '../../../improvements/improvementTable';
import Criterion from '@civ-clone/core-rule/Criterion';
import { Game } from '@civ-clone/core-game';
import Tile from '@civ-clone/core-world/Tile';
import TileImprovement from '@civ-clone/core-tile-improvement/TileImprovement';
import Unit from '@civ-clone/core-unit/Unit';
import UnitAction from '@civ-clone/core-unit/Action';
import { advanceOf } from '../../../science/advanceTable';
import { holderOf } from '@civ-clone/core-territory/TileOwner';
import { mayAttackAgain } from './aftermath';
import { ordersView } from '@civ-clone/base-unit-orders/ordersView';
import { routeOrders } from '../../lib/routeOrders';
import { takesCities } from '../../lib/capture';
import { unitEntry } from '../../unitTable';
import { workerJobs } from '../../workerJobs';

/** Whether pillaging takes `improvement`. */
export const pillageable = (improvement: TileImprovement): boolean =>
  knownImprovement(improvement) !== null || knownRoute(improvement) !== null;

export const getRules = (game: Game): Action[] => {
  const view = ordersView(game),
    { units, asking } = view,
    builds = (unit: Unit, key: string): boolean => {
      const entry = unitEntry(unit);

      return entry?.builds?.[key] === 1;
    },
    defended = (unit: Unit, to: Tile): boolean =>
      units.getByTile(to).some((other) => canDefend(other));

  // Those on foot on land, and ships at sea.
  const inItsElement = new Criterion(
    (unit: Unit, to: Tile): boolean => to.isLand() === unit instanceof Land
  );

  const { rows, routePlanner } = unitOrders(
    game,
    {
      partnerOf: (unit, tile) => partnerOn(unit, tile, game),
      // Ships let by others' waters aren't let to plunder them.
      pillagedPartnerOf: (unit, tile) => peacefulHolder(unit, tile, game),
      pillageable,
      pillageCriteria: [
        hasMovesLeft,
        isCurrentTile,
        new Criterion(
          (unit: Unit): boolean => unitEntry(unit)?.pillage === true
        ),
        inItsElement,
        // Its player's own roads are safe from it, if not what else they've made.
        new Criterion((unit: Unit, to: Tile): boolean =>
          game.tileImprovements
            .getByTile(to)
            .some(
              (improvement) =>
                knownImprovement(improvement) !== null ||
                (knownRoute(improvement) !== null &&
                  holderOf(to) !== unit.player())
            )
        ),
      ],
      defends: (unit: Unit): boolean => canDefend(unit),
      unnoticed: (unit: Unit, to: Tile): boolean =>
        hidesNationality(unit) || units.getByTile(to).every(hidesNationality),
      // Nobody is stopped by an enemy beside them.
      zoneOfControl: new Criterion((): boolean => true),
    },
    view
  );

  const attackCriteria = [
      new Criterion((unit: Unit): boolean => mayAttackAgain(unit, game)),
      // Aircraft only strike, and ships only fight ships.
      new Criterion((unit: Unit): boolean => !(unit instanceof Air)),
      inItsElement,
      // Not on the land of somebody we're at peace with, unless it's them we attack: that's to go there too.
      new Criterion((unit: Unit, to: Tile): boolean => {
        const partner = partnerOn(unit, to, game);

        return (
          partner === null ||
          units.getByTile(to).some((other) => other.player() === partner)
        );
      }),
      new Criterion(
        (unit: Unit, to: Tile): boolean => !isAnimal(unit) || isWild(to, game)
      ),
      // Somebody it can still hurt, or nobody who can defend themselves. A city like that is taken instead.
      new Criterion((unit: Unit, to: Tile): boolean =>
        defended(unit, to)
          ? units
              .getByTile(to)
              .some((other) => canDefend(other) && canHurt(unit, other))
          : game.cities.getByTile(to) === null
      ),
      // What only wears others down can't from a ship.
      new Criterion(
        (unit: Unit, to: Tile, from: Tile = unit.tile()): boolean =>
          !(unit instanceof Land) ||
          from.isLand() ||
          (unitEntry(unit)?.combatLimit ?? 100) >= 100
      ),
    ],
    captureCriteria = [
      new Criterion((unit: Unit) => takesCities(unit) && !isAnimal(unit)),
    ];

  const jobRows = workerJobs.map(
    ({ job: Job, build, improvement }): ActionRow => {
      const canBuild = new Criterion((unit: Unit): boolean =>
          builds(unit, build.key)
        ),
        effect = (unit: Unit, to: Tile, from: Tile = unit.tile()): UnitAction =>
          new Job(from, to, unit, game.rules, game.turn, game.pendingEffects);

      if (improvement !== null) {
        return { improvement, extra: [canBuild], effect };
      }

      const { featureType, prereqTech } = build.featureStructs![0];

      return {
        name: `clear/${featureType}`,
        criteria: [
          hasMovesLeft,
          isCurrentTile,
          canBuild,
          new Criterion((unit: Unit, to: Tile): boolean =>
            game.terrainFeatures
              .getByTerrain(to.terrain())
              .some((growing) => featureEntry(growing)?.key === featureType)
          ),
          new Criterion((unit: Unit): boolean =>
            game.playerResearch
              .getByPlayer(unit.player())
              .completed(advanceOf(prereqTech))
          ),
          // Not what's somebody else's, but for an enemy's.
          new Criterion(
            (unit: Unit, to: Tile): boolean =>
              peacefulHolder(unit, to, game) === null
          ),
        ],
        effect,
      };
    }
  );

  return actionRules(
    'civ4-unit',
    // In the order they're offered: a computer player takes the first, and a menu lists them so.
    [
      rows.landAircraft,
      rows.move,
      // Onto the land of somebody we're at peace with: war, or turn back.
      rows.sneakMove,
      rows.abortMove,
      alsoIf(rows.attack, ...attackCriteria),
      alsoIf(rows.sneakAttack, ...attackCriteria),
      alsoIf(rows.captureCity, ...captureCriteria),
      alsoIf(rows.sneakCaptureCity, ...captureCriteria),
      {
        ...rows.pillage,
        effect: (unit: Unit, to: Tile, from: Tile = unit.tile()): UnitAction =>
          new Pillage(
            from,
            to,
            unit,
            game.rules,
            game.tileImprovements,
            game.turn,
            game.pendingEffects
          ),
      },
      rows.fortify,
      rows.sleep,
      rows.activate,
      rows.disband,
      rows.noOrders,
      rows.foundCity,
      ...jobRows,
      rows.embark,
      rows.disembark,
      rows.sneakDisembark,
      rows.abortDisembark,
      rows.unload,
      rows.goto,
      ...(
        [
          [RoadTo, 'road-to'],
          [RailroadTo, 'railroad-to'],
        ] as [typeof RoadTo | typeof RailroadTo, string][]
      ).map(
        ([RouteAction, name]): ActionRow => ({
          name,
          criteria: [
            hasMovesLeft,
            new Criterion(
              (unit: Unit, to: Tile, from: Tile) =>
                to !== from && !to.isNeighbourOf(from)
            ),
            new Criterion((unit: Unit): boolean =>
              routeOrders(unit, game.playerResearch).includes(RouteAction)
            ),
            routePlanner.route(),
          ],
          effect: routePlanner.routeEffect(RouteAction),
        })
      ),
      rows.explore,
      rows.automate,
    ].map(asking),
    {
      ruleRegistry: game.rules,
      cityRegistry: game.cities,
      unitRegistry: units,
    }
  );
};

export default getRules;
