import {
  experienceDependencies,
  experienceOf,
} from '@civ-clone/base-unit-experience/experience';
import {
  grantPromotion,
  promotionsOf,
} from '@civ-clone/core-unit-promotion/promotions';
import {
  hasWhatItTakes,
  isOutdone,
  laterThan,
  trainingCost,
} from '../../lib/training';
import { knownUnit, unitTable } from '../../unitTable';
import BuyUpgrade from '@civ-clone/base-unit-action-upgrade/Rules/BuyUpgrade';
import CanUpgradeHere from '@civ-clone/base-unit-action-upgrade/Rules/CanUpgradeHere';
import City from '@civ-clone/core-city/City';
import Criterion from '@civ-clone/core-rule/Criterion';
import Effect from '@civ-clone/core-rule/Effect';
import { Game } from '@civ-clone/core-game';
import Naval from '@civ-clone/base-unit-type-naval/Naval';
import Tile from '@civ-clone/core-world/Tile';
import { Action } from '@civ-clone/core-unit/Rules/Action';
import Unit from '@civ-clone/core-unit/Unit';
import { unitEntry } from '../../unitTable';
import { UpgradeCause } from '@civ-clone/base-unit-upgrade/lib/UpgradeCause';
import UpgradeCost from '@civ-clone/base-unit-action-upgrade/Rules/UpgradeCost';
import UpgradeTarget from '@civ-clone/base-unit-upgrade/lib/Rules/UpgradeTarget';
import Upgraded from '@civ-clone/base-unit-upgrade/lib/Rules/Upgraded';
import { apart } from '../../../world/lib/apart';
import { computersPay } from '../../../difficulty/computersPay';
import { defines } from '../../../tables/defines';
import { holderOf } from '@civ-clone/core-territory/TileOwner';
import { isBarbarian } from '@civ-clone/base-civilization-barbarian/isBarbarian';
import { isByWater } from '../../../world/lib/isByWater';
import { waterBodyOf, watersBy } from '../../../world/lib/waterBody';
import { paidUpgradeRules } from '@civ-clone/base-unit-action-upgrade/lib/paidUpgrades';
import {
  promotionEntriesOf,
  promotionOf,
} from '../../../promotions/promotionTable';
import { takes } from './canStow';
import { unitExperience } from '@civ-clone/base-unit-experience/UnitExperience';

type UnitType = typeof Unit;

const led = new Set(
    unitTable.flatMap(({ entry }) => Object.keys(entry.unitClassUpgrades ?? {}))
  ),
  /** Every version of every kind that something leads to. */
  targets = unitTable.filter(({ entry }) => led.has(entry.class));

/**
 * Upgrading a unit for gold, anywhere on its player's own land: to any later type that their nearest city could train,
 *  by what it costs more. It keeps its promotions, but not all it has learnt.
 */
export const getRules = (
  game: Game
): (
  | Action
  | BuyUpgrade
  | CanUpgradeHere
  | UpgradeCost
  | UpgradeTarget
  | Upgraded
)[] => {
  // On the same land, or the same sea for a ship out on it, which only goes by ports.
  const isInReach = (unit: Unit, city: City): boolean => {
      const isShip = unit instanceof Naval,
        tile = unit.tile();

      return (
        (!isShip || isByWater(city.tile())) &&
        (tile.isWater()
          ? isShip && watersBy(city.tile()).includes(waterBodyOf(tile))
          : game.landMasses.getByTile(tile)?.hasTile(city.tile()) === true)
      );
    },
    nearestCity = (unit: Unit): City | null =>
      game.cities
        .getByPlayer(unit.player())
        .filter((city) => !city.destroyed() && isInReach(unit, city))
        .map((city): [City, number] => [
          city,
          apart(unit.tile(), city.tile()).distance,
        ])
        .reduce<[City, number] | null>(
          (nearest, one) =>
            nearest === null || one[1] < nearest[1] ? one : nearest,
          null
        )?.[0] ?? null,
    canBecome = (unit: Unit, Target: UnitType): boolean => {
      const from = knownUnit(unit),
        to = knownUnit(Target);

      if (
        from === null ||
        to === null ||
        !laterThan(unit.player(), from).has(to)
      ) {
        return false;
      }

      const aboard = game.transports.getByTransport(unit as never),
        city = nearestCity(unit);

      return (
        (to.entry.cargo ?? 0) >= aboard.length &&
        aboard.every((manifest) => takes(to.entry, manifest.unit())) &&
        city !== null &&
        hasWhatItTakes(to, city, game) &&
        !isOutdone(to, city, game)
      );
    };

  return [
    ...paidUpgradeRules('civ4-unit', game, {
      Targets: targets.map(({ unit }) => unit),
      canBecome,
    }),

    // What a computer player goes for: whatever is worth most.
    new UpgradeTarget(
      'civ4-unit:unit/upgrade-target',
      new Effect(
        (unit: Unit): UnitType | null =>
          targets
            .filter(({ unit: Target }) => canBecome(unit, Target))
            .sort((a, b) => (b.entry.cost ?? 0) - (a.entry.cost ?? 0))[0]
            ?.unit ?? null
      )
    ),

    new UpgradeCost(
      'civ4-unit:unit/upgrade-cost',
      new Criterion(
        (unit: Unit, Target: UnitType): boolean =>
          knownUnit(unit) !== null && knownUnit(Target) !== null
      ),
      new Effect((unit: Unit, Target: UnitType): number => {
        const player = unit.player();

        if (isBarbarian(player)) {
          return 0;
        }

        const more =
            trainingCost(knownUnit(Target)!, player, game) -
            trainingCost(knownUnit(unit)!, player, game),
          price = computersPay(
            player,
            defines.BASE_UNIT_UPGRADE_COST +
              Math.max(0, more) * defines.UNIT_UPGRADE_COST_PER_PRODUCTION,
            ({ aiUnitUpgradePercent }) => aiUnitUpgradePercent,
            game,
            0
          ),
          off = promotionEntriesOf(unit, game).reduce(
            (total, { upgradeDiscount = 0 }) => total + upgradeDiscount,
            0
          );

        return price - Math.floor((price * off) / 100);
      })
    ),

    new CanUpgradeHere(
      'civ4-unit:unit/can-upgrade-here',
      new Effect(
        (unit: Unit, tile: Tile): boolean => holderOf(tile) === unit.player()
      )
    ),

    new Upgraded(
      'civ4-unit:unit/upgraded/free-promotions',
      new Effect((unit: Unit): void => {
        const has = promotionsOf(unit, {
          unitImprovementRegistry: game.unitImprovements,
        }).map(({ constructor }) => constructor);

        // Its new kind's own, and not what its leader teaches whoever's trained.
        Object.keys(unitEntry(unit)?.freePromotions ?? {})
          .map(promotionOf)
          .filter((promotion) => !has.includes(promotion))
          .forEach((promotion) =>
            grantPromotion(unit, promotion, 'event', {
              ruleRegistry: game.rules,
              unitImprovementRegistry: game.unitImprovements,
            })
          );
      })
    ),

    // With new weapons to learn, unless there's a Great General to teach them.
    new Upgraded(
      'civ4-unit:unit/upgraded/experience',
      new Criterion(
        (unit: Unit, from: UnitType, cause?: UpgradeCause): boolean =>
          cause?.kind === 'paid' &&
          !promotionEntriesOf(unit, game).some(({ leader }) => leader)
      ),
      new Effect((unit: Unit): void => {
        const over =
          experienceOf(unit, experienceDependencies(game)) -
          defines.MAX_EXPERIENCE_AFTER_UPGRADE;

        if (over > 0) {
          game.extension(unitExperience).forUnit(unit).add(-over);
        }
      })
    ),
  ];
};

export default getRules;
