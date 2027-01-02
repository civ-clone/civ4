import {
  Action,
  hasMovesLeft,
  isCurrentTile,
  isNeighbouringTile,
} from '@civ-clone/core-unit/Rules/Action';
import { Air, Land } from '../../Types';
import { BoardShip, Pillage, RailroadTo, RoadTo, Unload } from '../../Actions';
import actionRules, {
  ActionRow,
} from '@civ-clone/base-unit-action-rules/lib/actionRules';
import { alsoIf, unitOrders } from '@civ-clone/base-unit-orders';
import { canDefend, canHurt } from '../../lib/battle';
import { areEnemies } from '../../../diplomacy/lib/enemies';
import { mayDeclareWar } from '../../../diplomacy/lib/wars';
import { isCityTo } from '../../../improvements/lib/fort';
import { isAnimal } from '../../lib/barbarians';
import { isWild } from '../../lib/animals';
import {
  hidesNationality,
  landPartnerOn,
  partnerOn,
  peacefulHolder,
} from '../../lib/territory';
import {
  knownImprovement,
  knownRoute,
} from '../../../improvements/improvementTable';
import { ITransport } from '@civ-clone/core-unit-transport/Transport';
import { NavalTransport } from '@civ-clone/library-unit/Types';
import Criterion from '@civ-clone/core-rule/Criterion';
import { Game } from '@civ-clone/core-game';
import Tile from '@civ-clone/core-world/Tile';
import TileImprovement from '@civ-clone/core-tile-improvement/TileImprovement';
import Unit from '@civ-clone/core-unit/Unit';
import UnitRegistry from '@civ-clone/core-unit/UnitRegistry';
import { isGuest, isUnseen, mayVisit } from '../../lib/guests';
import UnitAction from '@civ-clone/core-unit/Action';
import { advanceOf } from '../../../science/advanceTable';
import { holderOf } from '@civ-clone/core-territory/TileOwner';
import { canEnter } from '@civ-clone/core-unit/Rules/CanEnter';
import { BombardCity } from '../../BombardCity';
import { canBombard, mayAttackAgain } from './aftermath';
import { mayClear } from '../../lib/work';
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
    { asking } = view,
    // Guests in somebody's city are in nobody's way.
    units = {
      getByTile: (tile: Tile): Unit[] =>
        view.units.getByTile(tile).filter((unit) => !isGuest(unit, game)),
    } as UnitRegistry,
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
      // Nobody can tell whose a privateer is, but they can whose waters it's in.
      unnoticed: (unit: Unit, to: Tile): boolean =>
        hidesNationality(unit) ||
        (units
          .getByTile(to)
          .filter((other) => other.player() !== unit.player())
          .every(hidesNationality) &&
          landPartnerOn(unit, to, game) === null),
      // None of ours being there lets the others in after them, whether it's let by or was there when peace was made.
      isHarmless: (): boolean => true,
      // Nobody is stopped by an enemy beside them.
      zoneOfControl: new Criterion((): boolean => true),
    },
    { ...view, units }
  );

  const attackCriteria = [
      new Criterion((unit: Unit): boolean => mayAttackAgain(unit, game)),
      // Aircraft only strike, and ships only fight ships.
      new Criterion((unit: Unit): boolean => !(unit instanceof Air)),
      inItsElement,
      // Not on the land of somebody we're at peace with, unless it's them we attack: that's to go there too.
      new Criterion((unit: Unit, to: Tile): boolean => {
        const partner = landPartnerOn(unit, to, game);

        return (
          partner === null ||
          units.getByTile(to).some((other) => other.player() === partner)
        );
      }),
      new Criterion(
        (unit: Unit, to: Tile): boolean => !isAnimal(unit) || isWild(to, game)
      ),
      // Nor where it couldn't go in after them. An animal goes onto what it has emptied.
      new Criterion(
        (unit: Unit, to: Tile, from: Tile = unit.tile()): boolean =>
          isAnimal(unit) || canEnter(unit, to, from, game.rules)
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

  // Nobody breaks a peace they may not, with anybody they see there, or whose land it is if they aren't let in: one only
  //  just made, or with those on their own side.
  const peaceMayEnd = new Criterion((unit: Unit, to: Tile): boolean =>
    [
      landPartnerOn(unit, to, game),
      game.cities.getByTile(to)?.player() ?? null,
      ...units
        .getByTile(to)
        .filter((other) => !isUnseen(other))
        .map((other) => other.player()),
    ].every(
      (other) =>
        other === null ||
        other === unit.player() ||
        areEnemies(unit.player(), other, game) ||
        mayDeclareWar(unit.player(), other, game)
    )
  );

  const visitCriteria = [
    isNeighbouringTile,
    hasMovesLeft,
    new Criterion(
      (unit: Unit, to: Tile, from: Tile = unit.tile()): boolean =>
        mayVisit(unit, to, game) && canEnter(unit, to, from, game.rules)
    ),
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
          new Criterion((unit: Unit): boolean =>
            game.playerResearch
              .getByPlayer(unit.player())
              .completed(advanceOf(prereqTech))
          ),
          new Criterion((unit: Unit, to: Tile): boolean =>
            mayClear(unit, to, featureType, game)
          ),
        ],
        effect,
      };
    }
  );

  /** A ship of the same player's on `to` that has room for `unit`. */
  const shipFor = (unit: Unit, to: Tile): ITransport | undefined =>
    game.units
      .getByTile(to)
      .filter(
        (other) =>
          other !== unit &&
          other.player() === unit.player() &&
          other instanceof NavalTransport
      )
      .map((other) => other as unknown as ITransport)
      .find((ship) => ship.hasCapacity() && ship.canStow(unit));

  return actionRules(
    'civ4-unit',
    // In the order they're offered: a computer player takes the first, and a menu lists them so.
    [
      rows.landAircraft,
      // Aircraft are put aboard a ship as they land, rather than left over it.
      alsoIf(
        rows.move,
        new Criterion(
          (unit: Unit, to: Tile): boolean =>
            !(unit instanceof Air) || isCityTo(to, unit.player(), game)
        )
      ),
      // Into the city of somebody who has let them in.
      {
        ...rows.move,
        name: 'visit',
        criteria: [
          ...visitCriteria,
          new Criterion(
            (unit: Unit, to: Tile, from: Tile = unit.tile()): boolean =>
              from.isLand()
          ),
        ],
      },
      {
        ...rows.disembark,
        name: 'visit-ashore',
        criteria: [
          ...visitCriteria,
          new Criterion(
            (unit: Unit, to: Tile, from: Tile = unit.tile()): boolean =>
              !from.isLand() && game.transports.hasUnit(unit)
          ),
        ],
      },
      // Onto the land of somebody we're at peace with: war, or turn back.
      alsoIf(rows.sneakMove, peaceMayEnd),
      rows.abortMove,
      alsoIf(rows.attack, ...attackCriteria),
      alsoIf(rows.sneakAttack, peaceMayEnd, ...attackCriteria),
      alsoIf(rows.captureCity, ...captureCriteria),
      {
        name: 'bombard-city',
        criteria: [
          isNeighbouringTile,
          hasMovesLeft,
          new Criterion((unit: Unit, to: Tile): boolean => {
            const city = game.cities.getByTile(to);

            return city !== null && canBombard(unit, city, game);
          }),
        ],
        effect: (unit: Unit, to: Tile, from: Tile = unit.tile()): UnitAction =>
          new BombardCity(
            from,
            to,
            unit,
            game.cities.getByTile(to)!,
            game.rules
          ),
      },
      alsoIf(rows.sneakCaptureCity, peaceMayEnd, ...captureCriteria),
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
      // Nobody guards anything from aboard.
      alsoIf(
        rows.fortify,
        new Criterion((unit: Unit): boolean => !game.transports.hasUnit(unit))
      ),
      rows.sleep,
      rows.activate,
      rows.disband,
      rows.noOrders,
      rows.foundCity,
      ...jobRows,
      rows.embark,
      alsoIf(rows.disembark, hasMovesLeft),
      alsoIf(rows.sneakDisembark, peaceMayEnd, hasMovesLeft),
      alsoIf(rows.abortDisembark, hasMovesLeft),
      // In port, where it's already beside them.
      {
        name: 'board-ship',
        criteria: [
          isCurrentTile,
          new Criterion(
            (unit: Unit): boolean => !game.transports.hasUnit(unit)
          ),
          new Criterion(
            (unit: Unit, to: Tile): boolean => shipFor(unit, to) !== undefined
          ),
        ],
        effect: (unit: Unit, to: Tile, from: Tile = unit.tile()): UnitAction =>
          new BoardShip(from, to, unit, shipFor(unit, to)!, game.rules),
      },
      // It costs a ship nothing, so one that has no moves left does it as well.
      {
        ...rows.unload,
        criteria: [
          isCurrentTile,
          new Criterion(
            (unit: Unit): boolean =>
              unit instanceof NavalTransport && unit.hasCargo()
          ),
          new Criterion(
            (unit: Unit, to: Tile): boolean =>
              to.isLand() || to.getNeighbours().some((tile) => tile.isLand())
          ),
        ],
        effect: (unit: Unit, to: Tile, from: Tile = unit.tile()): UnitAction =>
          new Unload(from, to, unit, game.rules),
      },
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
            new Criterion(
              (unit: Unit): boolean =>
                builds(unit, 'Road') &&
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
