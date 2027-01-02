"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.getRules = exports.pillageable = void 0;
const Action_1 = require("@civ-clone/core-unit/Rules/Action");
const Types_1 = require("../../Types");
const Actions_1 = require("../../Actions");
const actionRules_1 = require("@civ-clone/base-unit-action-rules/lib/actionRules");
const base_unit_orders_1 = require("@civ-clone/base-unit-orders");
const battle_1 = require("../../lib/battle");
const enemies_1 = require("../../../diplomacy/lib/enemies");
const wars_1 = require("../../../diplomacy/lib/wars");
const fort_1 = require("../../../improvements/lib/fort");
const barbarians_1 = require("../../lib/barbarians");
const animals_1 = require("../../lib/animals");
const territory_1 = require("../../lib/territory");
const improvementTable_1 = require("../../../improvements/improvementTable");
const Types_2 = require("@civ-clone/library-unit/Types");
const Criterion_1 = require("@civ-clone/core-rule/Criterion");
const guests_1 = require("../../lib/guests");
const advanceTable_1 = require("../../../science/advanceTable");
const TileOwner_1 = require("@civ-clone/core-territory/TileOwner");
const CanEnter_1 = require("@civ-clone/core-unit/Rules/CanEnter");
const BombardCity_1 = require("../../BombardCity");
const aftermath_1 = require("./aftermath");
const work_1 = require("../../lib/work");
const ordersView_1 = require("@civ-clone/base-unit-orders/ordersView");
const routeOrders_1 = require("../../lib/routeOrders");
const capture_1 = require("../../lib/capture");
const unitTable_1 = require("../../unitTable");
const workerJobs_1 = require("../../workerJobs");
/** Whether pillaging takes `improvement`. */
const pillageable = (improvement) => (0, improvementTable_1.knownImprovement)(improvement) !== null || (0, improvementTable_1.knownRoute)(improvement) !== null;
exports.pillageable = pillageable;
const getRules = (game) => {
    const view = (0, ordersView_1.ordersView)(game), { asking } = view, 
    // Guests in somebody's city are in nobody's way.
    units = {
        getByTile: (tile) => view.units.getByTile(tile).filter((unit) => !(0, guests_1.isGuest)(unit, game)),
    }, builds = (unit, key) => {
        var _a;
        const entry = (0, unitTable_1.unitEntry)(unit);
        return ((_a = entry === null || entry === void 0 ? void 0 : entry.builds) === null || _a === void 0 ? void 0 : _a[key]) === 1;
    }, defended = (unit, to) => units.getByTile(to).some((other) => (0, battle_1.canDefend)(other));
    // Those on foot on land, and ships at sea.
    const inItsElement = new Criterion_1.default((unit, to) => to.isLand() === unit instanceof Types_1.Land);
    const { rows, routePlanner } = (0, base_unit_orders_1.unitOrders)(game, {
        partnerOf: (unit, tile) => (0, territory_1.partnerOn)(unit, tile, game),
        // Ships let by others' waters aren't let to plunder them.
        pillagedPartnerOf: (unit, tile) => (0, territory_1.peacefulHolder)(unit, tile, game),
        pillageable: exports.pillageable,
        pillageCriteria: [
            Action_1.hasMovesLeft,
            Action_1.isCurrentTile,
            new Criterion_1.default((unit) => { var _a; return ((_a = (0, unitTable_1.unitEntry)(unit)) === null || _a === void 0 ? void 0 : _a.pillage) === true; }),
            inItsElement,
            // Its player's own roads are safe from it, if not what else they've made.
            new Criterion_1.default((unit, to) => game.tileImprovements
                .getByTile(to)
                .some((improvement) => (0, improvementTable_1.knownImprovement)(improvement) !== null ||
                ((0, improvementTable_1.knownRoute)(improvement) !== null &&
                    (0, TileOwner_1.holderOf)(to) !== unit.player()))),
        ],
        defends: (unit) => (0, battle_1.canDefend)(unit),
        // Nobody can tell whose a privateer is, but they can whose waters it's in.
        unnoticed: (unit, to) => (0, territory_1.hidesNationality)(unit) ||
            (units
                .getByTile(to)
                .filter((other) => other.player() !== unit.player())
                .every(territory_1.hidesNationality) &&
                (0, territory_1.landPartnerOn)(unit, to, game) === null),
        // None of ours being there lets the others in after them, whether it's let by or was there when peace was made.
        isHarmless: () => true,
        // Nobody is stopped by an enemy beside them.
        zoneOfControl: new Criterion_1.default(() => true),
    }, { ...view, units });
    const attackCriteria = [
        new Criterion_1.default((unit) => (0, aftermath_1.mayAttackAgain)(unit, game)),
        // Aircraft only strike, and ships only fight ships.
        new Criterion_1.default((unit) => !(unit instanceof Types_1.Air)),
        inItsElement,
        // Not on the land of somebody we're at peace with, unless it's them we attack: that's to go there too.
        new Criterion_1.default((unit, to) => {
            const partner = (0, territory_1.landPartnerOn)(unit, to, game);
            return (partner === null ||
                units.getByTile(to).some((other) => other.player() === partner));
        }),
        new Criterion_1.default((unit, to) => !(0, barbarians_1.isAnimal)(unit) || (0, animals_1.isWild)(to, game)),
        // Nor where it couldn't go in after them. An animal goes onto what it has emptied.
        new Criterion_1.default((unit, to, from = unit.tile()) => (0, barbarians_1.isAnimal)(unit) || (0, CanEnter_1.canEnter)(unit, to, from, game.rules)),
        // Somebody it can still hurt, or nobody who can defend themselves. A city like that is taken instead.
        new Criterion_1.default((unit, to) => defended(unit, to)
            ? units
                .getByTile(to)
                .some((other) => (0, battle_1.canDefend)(other) && (0, battle_1.canHurt)(unit, other))
            : game.cities.getByTile(to) === null),
        // What only wears others down can't from a ship.
        new Criterion_1.default((unit, to, from = unit.tile()) => {
            var _a, _b;
            return !(unit instanceof Types_1.Land) ||
                from.isLand() ||
                ((_b = (_a = (0, unitTable_1.unitEntry)(unit)) === null || _a === void 0 ? void 0 : _a.combatLimit) !== null && _b !== void 0 ? _b : 100) >= 100;
        }),
    ], captureCriteria = [
        new Criterion_1.default((unit) => (0, capture_1.takesCities)(unit) && !(0, barbarians_1.isAnimal)(unit)),
    ];
    // Nobody breaks a peace they may not, with anybody they see there, or whose land it is if they aren't let in: one only
    //  just made, or with those on their own side.
    const peaceMayEnd = new Criterion_1.default((unit, to) => {
        var _a, _b;
        return [
            (0, territory_1.landPartnerOn)(unit, to, game),
            (_b = (_a = game.cities.getByTile(to)) === null || _a === void 0 ? void 0 : _a.player()) !== null && _b !== void 0 ? _b : null,
            ...units
                .getByTile(to)
                .filter((other) => !(0, guests_1.isUnseen)(other))
                .map((other) => other.player()),
        ].every((other) => other === null ||
            other === unit.player() ||
            (0, enemies_1.areEnemies)(unit.player(), other, game) ||
            (0, wars_1.mayBreakPeace)(unit.player(), other, game));
    });
    const visitCriteria = [
        Action_1.isNeighbouringTile,
        Action_1.hasMovesLeft,
        new Criterion_1.default((unit, to, from = unit.tile()) => (0, guests_1.mayVisit)(unit, to, game) && (0, CanEnter_1.canEnter)(unit, to, from, game.rules)),
    ];
    const jobRows = workerJobs_1.workerJobs.map(({ job: Job, build, improvement }) => {
        const canBuild = new Criterion_1.default((unit) => builds(unit, build.key)), effect = (unit, to, from = unit.tile()) => new Job(from, to, unit, game.rules, game.turn, game.pendingEffects);
        if (improvement !== null) {
            return { improvement, extra: [canBuild], effect };
        }
        const { featureType, prereqTech } = build.featureStructs[0];
        return {
            name: `clear/${featureType}`,
            criteria: [
                Action_1.hasMovesLeft,
                Action_1.isCurrentTile,
                canBuild,
                new Criterion_1.default((unit) => game.playerResearch
                    .getByPlayer(unit.player())
                    .completed((0, advanceTable_1.advanceOf)(prereqTech))),
                new Criterion_1.default((unit, to) => (0, work_1.mayClear)(unit, to, featureType, game)),
            ],
            effect,
        };
    });
    /** A ship of the same player's on `to` that has room for `unit`. */
    const shipFor = (unit, to) => game.units
        .getByTile(to)
        .filter((other) => other !== unit &&
        other.player() === unit.player() &&
        other instanceof Types_2.NavalTransport)
        .map((other) => other)
        .find((ship) => ship.hasCapacity() && ship.canStow(unit));
    return (0, actionRules_1.default)('civ4-unit', 
    // In the order they're offered: a computer player takes the first, and a menu lists them so.
    [
        rows.landAircraft,
        // Aircraft are put aboard a ship as they land, rather than left over it.
        (0, base_unit_orders_1.alsoIf)(rows.move, new Criterion_1.default((unit, to) => !(unit instanceof Types_1.Air) || (0, fort_1.isCityTo)(to, unit.player(), game))),
        // Into the city of somebody who has let them in.
        {
            ...rows.move,
            name: 'visit',
            criteria: [
                ...visitCriteria,
                new Criterion_1.default((unit, to, from = unit.tile()) => from.isLand()),
            ],
        },
        {
            ...rows.disembark,
            name: 'visit-ashore',
            criteria: [
                ...visitCriteria,
                new Criterion_1.default((unit, to, from = unit.tile()) => !from.isLand() && game.transports.hasUnit(unit)),
            ],
        },
        // Onto the land of somebody we're at peace with: war, or turn back.
        (0, base_unit_orders_1.alsoIf)(rows.sneakMove, peaceMayEnd),
        rows.abortMove,
        (0, base_unit_orders_1.alsoIf)(rows.attack, ...attackCriteria),
        (0, base_unit_orders_1.alsoIf)(rows.sneakAttack, peaceMayEnd, ...attackCriteria),
        (0, base_unit_orders_1.alsoIf)(rows.captureCity, ...captureCriteria),
        {
            name: 'bombard-city',
            criteria: [
                Action_1.isNeighbouringTile,
                Action_1.hasMovesLeft,
                new Criterion_1.default((unit, to) => {
                    const city = game.cities.getByTile(to);
                    return city !== null && (0, aftermath_1.canBombard)(unit, city, game);
                }),
            ],
            effect: (unit, to, from = unit.tile()) => new BombardCity_1.BombardCity(from, to, unit, game.cities.getByTile(to), game.rules),
        },
        (0, base_unit_orders_1.alsoIf)(rows.sneakCaptureCity, peaceMayEnd, ...captureCriteria),
        {
            ...rows.pillage,
            effect: (unit, to, from = unit.tile()) => new Actions_1.Pillage(from, to, unit, game.rules, game.tileImprovements, game.turn, game.pendingEffects),
        },
        // Nobody guards anything from aboard.
        (0, base_unit_orders_1.alsoIf)(rows.fortify, new Criterion_1.default((unit) => !game.transports.hasUnit(unit))),
        rows.sleep,
        rows.activate,
        rows.disband,
        rows.noOrders,
        rows.foundCity,
        ...jobRows,
        rows.embark,
        (0, base_unit_orders_1.alsoIf)(rows.disembark, Action_1.hasMovesLeft),
        (0, base_unit_orders_1.alsoIf)(rows.sneakDisembark, peaceMayEnd, Action_1.hasMovesLeft),
        (0, base_unit_orders_1.alsoIf)(rows.abortDisembark, Action_1.hasMovesLeft),
        // In port, where it's already beside them.
        {
            name: 'board-ship',
            criteria: [
                Action_1.isCurrentTile,
                new Criterion_1.default((unit) => !game.transports.hasUnit(unit)),
                new Criterion_1.default((unit, to) => shipFor(unit, to) !== undefined),
            ],
            effect: (unit, to, from = unit.tile()) => new Actions_1.BoardShip(from, to, unit, shipFor(unit, to), game.rules),
        },
        // It costs a ship nothing, so one that has no moves left does it as well.
        {
            ...rows.unload,
            criteria: [
                Action_1.isCurrentTile,
                new Criterion_1.default((unit) => unit instanceof Types_2.NavalTransport && unit.hasCargo()),
                new Criterion_1.default((unit, to) => to.isLand() || to.getNeighbours().some((tile) => tile.isLand())),
            ],
            effect: (unit, to, from = unit.tile()) => new Actions_1.Unload(from, to, unit, game.rules),
        },
        rows.goto,
        ...[
            [Actions_1.RoadTo, 'road-to'],
            [Actions_1.RailroadTo, 'railroad-to'],
        ].map(([RouteAction, name]) => ({
            name,
            criteria: [
                Action_1.hasMovesLeft,
                new Criterion_1.default((unit, to, from) => to !== from && !to.isNeighbourOf(from)),
                new Criterion_1.default((unit) => builds(unit, 'Road') &&
                    (0, routeOrders_1.routeOrders)(unit, game.playerResearch).includes(RouteAction)),
                routePlanner.route(),
            ],
            effect: routePlanner.routeEffect(RouteAction),
        })),
        rows.explore,
        rows.automate,
    ].map(asking), {
        ruleRegistry: game.rules,
        cityRegistry: game.cities,
        unitRegistry: units,
    });
};
exports.getRules = getRules;
exports.default = exports.getRules;
//# sourceMappingURL=action.js.map