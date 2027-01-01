"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.getRules = void 0;
const experience_1 = require("@civ-clone/base-unit-experience/experience");
const promotions_1 = require("@civ-clone/core-unit-promotion/promotions");
const training_1 = require("../../lib/training");
const unitTable_1 = require("../../unitTable");
const CanUpgradeHere_1 = require("@civ-clone/base-unit-action-upgrade/Rules/CanUpgradeHere");
const Criterion_1 = require("@civ-clone/core-rule/Criterion");
const Effect_1 = require("@civ-clone/core-rule/Effect");
const Naval_1 = require("@civ-clone/base-unit-type-naval/Naval");
const unitTable_2 = require("../../unitTable");
const UpgradeCost_1 = require("@civ-clone/base-unit-action-upgrade/Rules/UpgradeCost");
const UpgradeTarget_1 = require("@civ-clone/base-unit-upgrade/lib/Rules/UpgradeTarget");
const Upgraded_1 = require("@civ-clone/base-unit-upgrade/lib/Rules/Upgraded");
const apart_1 = require("../../../world/lib/apart");
const computersPay_1 = require("../../../difficulty/computersPay");
const defines_1 = require("../../../tables/defines");
const TileOwner_1 = require("@civ-clone/core-territory/TileOwner");
const isBarbarian_1 = require("@civ-clone/base-civilization-barbarian/isBarbarian");
const isByWater_1 = require("../../../world/lib/isByWater");
const waterBody_1 = require("../../../world/lib/waterBody");
const paidUpgrades_1 = require("@civ-clone/base-unit-action-upgrade/lib/paidUpgrades");
const promotionTable_1 = require("../../../promotions/promotionTable");
const canStow_1 = require("./canStow");
const UnitExperience_1 = require("@civ-clone/base-unit-experience/UnitExperience");
const led = new Set(unitTable_1.unitTable.flatMap(({ entry }) => { var _a; return Object.keys((_a = entry.unitClassUpgrades) !== null && _a !== void 0 ? _a : {}); })), 
/** Every version of every kind that something leads to. */
targets = unitTable_1.unitTable.filter(({ entry }) => led.has(entry.class));
/**
 * Upgrading a unit for gold, anywhere on its player's own land: to any later type that their nearest city could train,
 *  by what it costs more. It keeps its promotions, but not all it has learnt.
 */
const getRules = (game) => {
    // On the same land, or the same sea for a ship out on it, which only goes by ports.
    const isInReach = (unit, city) => {
        var _a;
        const isShip = unit instanceof Naval_1.default, tile = unit.tile();
        return ((!isShip || (0, isByWater_1.isByWater)(city.tile())) &&
            (tile.isWater()
                ? isShip && (0, waterBody_1.watersBy)(city.tile()).includes((0, waterBody_1.waterBodyOf)(tile))
                : ((_a = game.landMasses.getByTile(tile)) === null || _a === void 0 ? void 0 : _a.hasTile(city.tile())) === true));
    }, nearestCity = (unit) => {
        var _a, _b;
        return (_b = (_a = game.cities
            .getByPlayer(unit.player())
            .filter((city) => !city.destroyed() && isInReach(unit, city))
            .map((city) => [
            city,
            (0, apart_1.apart)(unit.tile(), city.tile()).distance,
        ])
            .reduce((nearest, one) => nearest === null || one[1] < nearest[1] ? one : nearest, null)) === null || _a === void 0 ? void 0 : _a[0]) !== null && _b !== void 0 ? _b : null;
    }, canBecome = (unit, Target) => {
        var _a;
        const from = (0, unitTable_1.knownUnit)(unit), to = (0, unitTable_1.knownUnit)(Target);
        if (from === null ||
            to === null ||
            !(0, training_1.laterThan)(unit.player(), from).has(to)) {
            return false;
        }
        const aboard = game.transports.getByTransport(unit), city = nearestCity(unit);
        return (((_a = to.entry.cargo) !== null && _a !== void 0 ? _a : 0) >= aboard.length &&
            aboard.every((manifest) => (0, canStow_1.takes)(to.entry, manifest.unit())) &&
            city !== null &&
            (0, training_1.hasWhatItTakes)(to, city, game) &&
            !(0, training_1.isOutdone)(to, city, game));
    };
    return [
        ...(0, paidUpgrades_1.paidUpgradeRules)('civ4-unit', game, {
            Targets: targets.map(({ unit }) => unit),
            canBecome,
        }),
        // What a computer player goes for: whatever is worth most.
        new UpgradeTarget_1.default('civ4-unit:unit/upgrade-target', new Effect_1.default((unit) => {
            var _a, _b;
            return (_b = (_a = targets
                .filter(({ unit: Target }) => canBecome(unit, Target))
                .sort((a, b) => { var _a, _b; return ((_a = b.entry.cost) !== null && _a !== void 0 ? _a : 0) - ((_b = a.entry.cost) !== null && _b !== void 0 ? _b : 0); })[0]) === null || _a === void 0 ? void 0 : _a.unit) !== null && _b !== void 0 ? _b : null;
        })),
        new UpgradeCost_1.default('civ4-unit:unit/upgrade-cost', new Criterion_1.default((unit, Target) => (0, unitTable_1.knownUnit)(unit) !== null && (0, unitTable_1.knownUnit)(Target) !== null), new Effect_1.default((unit, Target) => {
            const player = unit.player();
            if ((0, isBarbarian_1.isBarbarian)(player)) {
                return 0;
            }
            const more = (0, training_1.trainingCost)((0, unitTable_1.knownUnit)(Target), player, game) -
                (0, training_1.trainingCost)((0, unitTable_1.knownUnit)(unit), player, game), price = (0, computersPay_1.computersPay)(player, defines_1.defines.BASE_UNIT_UPGRADE_COST +
                Math.max(0, more) * defines_1.defines.UNIT_UPGRADE_COST_PER_PRODUCTION, ({ aiUnitUpgradePercent }) => aiUnitUpgradePercent, game, 0), off = (0, promotionTable_1.promotionEntriesOf)(unit, game).reduce((total, { upgradeDiscount = 0 }) => total + upgradeDiscount, 0);
            return price - Math.floor((price * off) / 100);
        })),
        new CanUpgradeHere_1.default('civ4-unit:unit/can-upgrade-here', new Effect_1.default((unit, tile) => (0, TileOwner_1.holderOf)(tile) === unit.player())),
        new Upgraded_1.default('civ4-unit:unit/upgraded/free-promotions', new Effect_1.default((unit) => {
            var _a, _b;
            const has = (0, promotions_1.promotionsOf)(unit, {
                unitImprovementRegistry: game.unitImprovements,
            }).map(({ constructor }) => constructor);
            // Its new kind's own, and not what its leader teaches whoever's trained.
            Object.keys((_b = (_a = (0, unitTable_2.unitEntry)(unit)) === null || _a === void 0 ? void 0 : _a.freePromotions) !== null && _b !== void 0 ? _b : {})
                .map(promotionTable_1.promotionOf)
                .filter((promotion) => !has.includes(promotion))
                .forEach((promotion) => (0, promotions_1.grantPromotion)(unit, promotion, 'event', {
                ruleRegistry: game.rules,
                unitImprovementRegistry: game.unitImprovements,
            }));
        })),
        // With new weapons to learn, unless there's a Great General to teach them.
        new Upgraded_1.default('civ4-unit:unit/upgraded/experience', new Criterion_1.default((unit, from, cause) => (cause === null || cause === void 0 ? void 0 : cause.kind) === 'paid' &&
            !(0, promotionTable_1.promotionEntriesOf)(unit, game).some(({ leader }) => leader)), new Effect_1.default((unit) => {
            const over = (0, experience_1.experienceOf)(unit, (0, experience_1.experienceDependencies)(game)) -
                defines_1.defines.MAX_EXPERIENCE_AFTER_UPGRADE;
            if (over > 0) {
                game.extension(UnitExperience_1.unitExperience).forUnit(unit).add(-over);
            }
        })),
    ];
};
exports.getRules = getRules;
exports.default = exports.getRules;
//# sourceMappingURL=upgrade.js.map