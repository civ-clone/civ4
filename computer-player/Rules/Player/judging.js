"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.getRules = void 0;
// What the shared computer players ask a game for, about settling, the land, battles and what cities build. This is ours,
//  not how the original's decide.
const unitTable_1 = require("../../../unit/unitTable");
const BattleOdds_1 = require("@civ-clone/base-strategy-ai/Rules/BattleOdds");
const CitySite_1 = require("@civ-clone/base-strategy-ai/Rules/CitySite");
const Attack_1 = require("@civ-clone/core-unit/Yields/Attack");
const BuildPriority_1 = require("@civ-clone/core-city-build/Rules/BuildPriority");
const CityImprovement_1 = require("@civ-clone/core-city-improvement/CityImprovement");
const Criterion_1 = require("@civ-clone/core-rule/Criterion");
const Defence_1 = require("@civ-clone/core-unit/Yields/Defence");
const Effect_1 = require("@civ-clone/core-rule/Effect");
const High_1 = require("@civ-clone/core-rule/Priorities/High");
const Roles_1 = require("@civ-clone/base-unit-role/Roles");
const roleOf_1 = require("@civ-clone/base-unit-role/roleOf");
const Attacker_1 = require("@civ-clone/base-strategy-ai/Rules/Attacker");
const Expansion_1 = require("@civ-clone/base-leader-personality/Rules/Player/Expansion");
const ExplorersWanted_1 = require("@civ-clone/base-strategy-ai/Rules/ExplorersWanted");
const LandWork_1 = require("../../lib/LandWork");
const Settling_1 = require("../../lib/Settling");
const SettlersFirst_1 = require("@civ-clone/base-strategy-ai/Rules/SettlersFirst");
const TerrainJobs_1 = require("@civ-clone/base-strategy-terrain-work/Rules/TerrainJobs");
const TerrainWorkSite_1 = require("@civ-clone/base-strategy-terrain-work/Rules/TerrainWorkSite");
const TerrainWorkersWanted_1 = require("@civ-clone/base-strategy-ai/Rules/TerrainWorkersWanted");
const UnitsWanted_1 = require("@civ-clone/base-strategy-ai/Rules/UnitsWanted");
const Fortifies_1 = require("@civ-clone/base-unit-trait-fortifies/Fortifies");
const traits_1 = require("@civ-clone/core-unit/traits");
const guards_1 = require("../../lib/guards");
const sieges_1 = require("../../lib/sieges");
const UnitWorth_1 = require("@civ-clone/base-strategy-ai/Rules/UnitWorth");
const SeaWork_1 = require("../../lib/SeaWork");
const Units_1 = require("../../../unit/Units");
const enemies_1 = require("../../../diplomacy/lib/enemies");
const spies_1 = require("../../lib/spies");
const missions_1 = require("../../lib/missions");
const buildingWorth_1 = require("../../lib/buildingWorth");
const territory_1 = require("../../../unit/lib/territory");
const Projects_1 = require("../../../projects/Projects");
const weapons_1 = require("../../../nuclear/lib/weapons");
const wars_1 = require("../../../diplomacy/lib/wars");
const nuclear_1 = require("../../lib/nuclear");
const internetWorth_1 = require("../../lib/internetWorth");
const buildingTable_1 = require("../../../buildings/buildingTable");
const odds_1 = require("../../lib/odds");
/** How keen a player with something to spend on spies is on one. */
const A_SPY = 6;
/** How keen a player with no Workers is on some, beside other units. */
const WORKERS = 8;
/** And one large enough for Settlers, with nobody to go with them. */
const ESCORT = 20;
/** And soldiers for a siege, with none yet. */
const SOLDIERS = 12;
/** The most of each kind of Missionary and Executive to have at once. */
const MOST_ENVOYS = 2;
const isEnvoyType = (UnitType) => {
    const entry = (0, unitTable_1.unitEntry)(UnitType);
    return entry !== null && (0, missions_1.isEnvoy)(entry);
};
/** And a nuclear weapon, once it has thought of it: one time of asking in so many. */
const NUCLEAR_WEAPONS = 12, THINKS_OF_THEM = 12;
/** And the project that lets everybody have them, which hardly any leader begins, and a guard against them. */
const LETTING_THEM_LOOSE = 6, THINKS_OF_THAT = 100, GUARDING_AGAINST_THEM = 6;
/** The most units out exploring at once. */
const EXPLORERS = 1;
const NO_SITE = { worth: 0, crowded: false };
const getRules = (game) => {
    const landWork = new LandWork_1.LandWork(game), seaWork = new SeaWork_1.default(game), settling = new Settling_1.Settling(game), 
    // How many of `UnitType` a player has or has on order.
    countOf = (player, UnitType) => game.units
        .getByPlayer(player)
        .filter((unit) => unit.constructor === UnitType).length +
        game.cities
            .getByPlayer(player)
            .filter((city) => {
            var _a;
            return ((_a = game.cityBuilds.getByCity(city).building()) === null || _a === void 0 ? void 0 : _a.item()) ===
                UnitType;
        }).length;
    return [
        new CitySite_1.CitySite('civ4-computer-player:player/city-site', new Effect_1.default((player, tile) => { var _a; return (_a = settling.site(player, tile)) !== null && _a !== void 0 ? _a : NO_SITE; })),
        // Its units have the one strength, to attack and defend with.
        new Attacker_1.default('civ4-computer-player:unit/attacker', new Effect_1.default((UnitType) => (0, roleOf_1.hasRole)(UnitType, Roles_1.AttackRole, game.rules))),
        new Expansion_1.default('civ4-computer-player:player/expansion/means', new Criterion_1.default((player) => !settling.roomToGrow(player)), new Effect_1.default(() => 0)),
        new SettlersFirst_1.default('civ4-computer-player:city/settlers-first', new Criterion_1.default((city) => settling.settlersFirst(city)), new Effect_1.default(() => true)),
        new TerrainWorkersWanted_1.default('civ4-computer-player:player/workers-wanted', new Effect_1.default((player) => settling.workersWanted(player))),
        // Beasts have most of those who go far.
        new ExplorersWanted_1.default('civ4-computer-player:player/explorers-wanted', new Effect_1.default(() => EXPLORERS)),
        // Workers cost a city no people, so even one of a single person makes some. The shared computer players see to it in
        //  any larger, while there's work for them.
        new UnitsWanted_1.default('civ4-computer-player:city/units-wanted/workers', new Criterion_1.default((city, offers) => offers.some(({ unit }) => unit === Units_1.Workers)), new Criterion_1.default((city) => game.cityGrowth.getByCity(city).size() <= 1), new Effect_1.default((city) => {
            const player = city.player();
            return {
                unit: Units_1.Workers,
                need: WORKERS,
                have: countOf(player, Units_1.Workers),
                wanted: settling.workersWanted(player),
            };
        })),
        // Somebody for a city to send with its religion or its corporation, while there's anywhere that could do with them.
        new UnitsWanted_1.default('civ4-computer-player:city/units-wanted/envoys', new Criterion_1.default((city, offers) => offers.some(({ unit }) => isEnvoyType(unit))), new Effect_1.default((city, offers) => {
            var _a;
            const player = city.player(), wanted = offers
                .filter(({ unit }) => isEnvoyType(unit))
                .map(({ unit }) => {
                const entry = (0, unitTable_1.unitEntry)(unit), missions = (0, missions_1.missionsFrom)(city.tile(), player, entry, game);
                return {
                    unit,
                    need: (0, missions_1.missionWorth)(player, entry, missions, game),
                    have: countOf(player, unit),
                    wanted: Math.min(MOST_ENVOYS, missions.length),
                };
            });
            return ((_a = wanted
                .filter(({ have, wanted }) => have < wanted)
                .sort((one, other) => other.need - one.need)[0]) !== null && _a !== void 0 ? _a : null);
        })),
        // A spy to spend what's been gathered against others.
        new UnitsWanted_1.default('civ4-computer-player:city/units-wanted/spies', new Criterion_1.default((_, offers) => offers.some(({ unit }) => { var _a; return ((_a = (0, unitTable_1.unitEntry)(unit)) === null || _a === void 0 ? void 0 : _a.spy) === true; })), new Effect_1.default((city, offers) => {
            const { unit } = offers.find((offer) => { var _a; return ((_a = (0, unitTable_1.unitEntry)(offer.unit)) === null || _a === void 0 ? void 0 : _a.spy) === true; });
            return {
                unit,
                need: A_SPY,
                have: countOf(city.player(), unit),
                wanted: (0, spies_1.spiesWanted)(city.player(), game),
            };
        })),
        // Strength tells by far more than its own amount in a battle, so a few who are strong are worth more than many who aren't.
        new UnitWorth_1.default('civ4-computer-player:city/unit-worth', new Effect_1.default((city, UnitType, YieldType, strength) => {
            var _a;
            const { cityAttack = 0, cityDefense = 0 } = (_a = (0, unitTable_1.unitEntry)(UnitType)) !== null && _a !== void 0 ? _a : {};
            return ((strength *
                (1 +
                    (YieldType === Defence_1.default
                        ? cityDefense
                        : cityAttack) /
                        100)) **
                2);
        })),
        // A boat for each of its waters with something in it, and as they're used up, one at a time.
        new UnitsWanted_1.default('civ4-computer-player:city/units-wanted/work-boat', new Criterion_1.default((city, offers) => offers.some(({ unit }) => unit === Units_1.WorkBoat)), new Effect_1.default((city) => {
            const player = city.player();
            return {
                unit: Units_1.WorkBoat,
                need: WORKERS,
                have: countOf(player, Units_1.WorkBoat),
                wanted: Math.min(1, seaWork.sites(player).length),
            };
        })),
        // Somebody to go with a city's Settlers, before it has any: the best there is for what they cost.
        new UnitsWanted_1.default('civ4-computer-player:city/units-wanted/escort', new Criterion_1.default((city) => settling.wantsToSettle(city)), new Effect_1.default((city, offers) => {
            const worth = ({ cost, unit }) => {
                var _a, _b;
                return (0, UnitWorth_1.unitWorth)(game.rules, city, unit, Defence_1.default, (_b = (_a = (0, unitTable_1.unitEntry)(unit)) === null || _a === void 0 ? void 0 : _a.combat) !== null && _b !== void 0 ? _b : 0) / cost;
            }, [best] = offers
                .filter(({ unit }) => {
                var _a;
                return ((_a = (0, unitTable_1.unitEntry)(unit)) === null || _a === void 0 ? void 0 : _a.domain) === 'Land' &&
                    (0, traits_1.hasTrait)(unit, Fortifies_1.default, game.rules);
            })
                .sort((a, b) => worth(b) - worth(a));
            return best === undefined
                ? null
                : {
                    unit: best.unit,
                    need: ESCORT,
                    have: (0, guards_1.guardsOn)(city.tile(), city.player(), game).length,
                    wanted: guards_1.GUARDS_TO_SETTLE,
                };
        })),
        // Soldiers for the siege it's about, or getting ready for, from every city they could walk there from.
        new UnitsWanted_1.default('civ4-computer-player:city/units-wanted/soldiers', new Criterion_1.default((city) => {
            const siege = (0, sieges_1.siegeOf)(city.player(), game);
            return (siege !== null &&
                (0, sieges_1.walkableFrom)(siege.camp.tile(), city.player(), game).has(city.tile()));
        }), new Effect_1.default((city, offers) => {
            const worth = ({ cost, unit }) => {
                var _a, _b;
                return (0, UnitWorth_1.unitWorth)(game.rules, city, unit, Attack_1.default, (_b = (_a = (0, unitTable_1.unitEntry)(unit)) === null || _a === void 0 ? void 0 : _a.combat) !== null && _b !== void 0 ? _b : 0) / cost;
            }, soldiers = offers
                .filter(({ unit }) => (0, sieges_1.isSoldierType)(unit))
                .sort((a, b) => worth(b) - worth(a)), 
            // Worth less in a fight than others for what they cost, but it's they who get the others past walls.
            engine = (0, sieges_1.wantsEngines)(city.player(), game)
                ? soldiers.find(({ unit }) => (0, sieges_1.isBatteryType)(unit))
                : undefined, 
            // And only so many, as they finish nobody off.
            best = engine !== null && engine !== void 0 ? engine : soldiers.find(({ unit }) => !(0, sieges_1.isBatteryType)(unit));
            return best === undefined
                ? null
                : {
                    unit: best.unit,
                    need: SOLDIERS,
                    have: (0, sieges_1.soldiersOf)(city.player(), game),
                    wanted: (0, sieges_1.soldiersWanted)(city.player(), game),
                };
        })),
        // As many as two for each of its cities, or of everybody else's if they've fewer, and one more: the fewer it has, the
        //  likelier. It's for when there's no war to make other things for.
        new UnitsWanted_1.default('civ4-computer-player:city/units-wanted/nuclear-weapons', new Criterion_1.default((city, offers) => offers.some(({ unit }) => (0, nuclear_1.isNuclear)(unit))), new Criterion_1.default((city) => game.rng() * THINKS_OF_THEM < 1 &&
            (0, sieges_1.siegeOf)(city.player(), game) === null &&
            (0, wars_1.enemiesOf)(city.player(), game).length === 0), new Effect_1.default((city, offers) => {
            const player = city.player(), [best] = offers
                .filter(({ unit }) => (0, nuclear_1.isNuclear)(unit) && (0, nuclear_1.isOfUseIn)(city, unit, game))
                .sort((a, b) => a.cost - b.cost), ours = game.cities.getByPlayer(player).length, wanted = 1 + 2 * Math.min(ours, game.cities.length - ours), have = game.units
                .getByPlayer(player)
                .filter((unit) => (0, weapons_1.blastOf)(unit) !== null).length +
                game.cities
                    .getByPlayer(player)
                    .filter((other) => { var _a; return (0, nuclear_1.isNuclear)((_a = game.cityBuilds.getByCity(other).building()) === null || _a === void 0 ? void 0 : _a.item()); }).length;
            return best === undefined ||
                game.rng() * 100 >= 90 - (80 * have) / wanted
                ? null
                : { unit: best.unit, need: NUCLEAR_WEAPONS, have, wanted };
        })),
        new TerrainJobs_1.default('civ4-computer-player:tile/terrain-jobs', new Effect_1.default((tile, player) => landWork.jobs(tile, player))),
        new TerrainWorkSite_1.default('civ4-computer-player:tile/terrain-work-site', new Effect_1.default((tile, player, job) => landWork.allows(tile, player, job))),
        new BattleOdds_1.default('civ4-computer-player:unit/battle-odds/at-peace', new High_1.default(), 
        // A Privateer could, with nobody the wiser, but the shared computer players don't weigh whom they'd wrong.
        new Criterion_1.default((attacker, defender) => (0, territory_1.hidesNationality)(attacker) &&
            !(0, enemies_1.areEnemies)(attacker.player(), defender.player(), game)), new Effect_1.default(() => 0)),
        new BattleOdds_1.default('civ4-computer-player:unit/battle-odds/rounds', new Effect_1.default((attacker, defender, attack, defence) => (0, odds_1.oddsOf)(attacker, defender, attack.value(), defence.value(), game))),
        new BuildPriority_1.default('civ4-computer-player:city/build-priority', new Criterion_1.default((cityBuild, item) => Object.prototype.isPrototypeOf.call(CityImprovement_1.default, item) && (0, buildingTable_1.knownBuilding)(item) !== null), new Effect_1.default((cityBuild, item, yields) => (0, buildingWorth_1.buildingScore)(cityBuild.city(), (0, buildingTable_1.knownBuilding)(item), yields, game))),
        new BuildPriority_1.default('civ4-computer-player:city/build-priority/internet', new Criterion_1.default((cityBuild, item) => item === Projects_1.Internet), new Effect_1.default((cityBuild) => (0, internetWorth_1.internetScore)(cityBuild.city().player(), game))),
        new BuildPriority_1.default('civ4-computer-player:city/build-priority/manhattan-project', new Criterion_1.default((cityBuild, item) => item === Projects_1.ManhattanProject), new Effect_1.default(() => game.rng() * THINKS_OF_THAT < 1 ? LETTING_THEM_LOOSE : -1)),
        new BuildPriority_1.default('civ4-computer-player:city/build-priority/strategic-defence', new Criterion_1.default((cityBuild, item) => item === Projects_1.StrategicDefenceInitiative), new Effect_1.default(() => GUARDING_AGAINST_THEM)),
    ];
};
exports.getRules = getRules;
exports.default = exports.getRules;
//# sourceMappingURL=judging.js.map