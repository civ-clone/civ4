"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.register = void 0;
const free_specialists_1 = require("./Rules/City/free-specialists");
const capitalizationRules_1 = require("@civ-clone/base-city-improvement-capitalization/lib/capitalizationRules");
const core_game_1 = require("@civ-clone/core-game");
const TileImprovements_1 = require("../improvements/TileImprovements");
const enemies_1 = require("../diplomacy/lib/enemies");
const can_be_worked_1 = require("./Rules/City/can-be-worked");
const can_found_city_1 = require("./Rules/Tile/can-found-city");
const cost_1 = require("./Rules/City/cost");
const growth_cost_1 = require("./Rules/City/growth-cost");
const building_held_1 = require("./Rules/City/building-held");
const cityRules_1 = require("@civ-clone/base-city-lifecycle/lib/cityRules");
const city_tile_yield_1 = require("./Rules/Tile/city-tile-yield");
const yield_1 = require("./Rules/City/yield");
const yield_modifier_1 = require("./Rules/City/yield-modifier");
const feature_cleared_1 = require("./Rules/Tile/feature-cleared");
const found_1 = require("./Rules/City/found");
const autoBuild_1 = require("@civ-clone/base-city-auto-build/lib/autoBuild");
const inDisorder_1 = require("./lib/inDisorder");
const isHuman_1 = require("@civ-clone/base-difficulty/lib/isHuman");
const Revolt_1 = require("@civ-clone/base-territory/Revolt");
const cityCulture_1 = require("../culture/lib/cityCulture");
const improvementTable_1 = require("../improvements/improvementTable");
const production_1 = require("./Rules/City/production");
const registerAvailableSpecialists_1 = require("./registerAvailableSpecialists");
const improvementTable_2 = require("../improvements/improvementTable");
const advanceTable_1 = require("../science/advanceTable");
const specialist_limit_1 = require("./Rules/City/specialist-limit");
const unitTable_1 = require("../unit/unitTable");
const buildings_1 = require("../buildings/lib/buildings");
const CityWorks_1 = require("./CityWorks");
const turn_start_1 = require("./Rules/Player/turn-start");
const register = (game) => {
    const hasRailroads = (city) => {
        const needs = improvementTable_2.routeTable.find(({ improvement }) => improvement === TileImprovements_1.Railroad).build.prereqTech;
        return (needs === undefined ||
            game.playerResearch
                .getByPlayer(city.player())
                .completed((0, advanceTable_1.advanceOf)(needs)));
    }, shared = (0, cityRules_1.cityRules)('civ4-city', game, {
        autoBuildable: (buildItem) => (0, autoBuild_1.improvementsOnly)(buildItem) && !(0, capitalizationRules_1.isCapitalization)(buildItem.item()),
        // Nobody is lost of a city that's most theirs already, or that came of its own accord.
        shrinksWhenCaptured: (city, captor, cause) => !(0, Revolt_1.isRevolt)(cause) && (0, cityCulture_1.mostCulturedIn)(city, game) !== captor,
        isHuman: (player) => (0, isHuman_1.default)(player, game.clients),
        clearedByCity: (improvement) => (0, improvementTable_1.knownRoute)(improvement) === null,
        givenToTile: [
            [TileImprovements_1.Railroad, hasRailroads],
            [TileImprovements_1.Road, (city) => !hasRailroads(city)],
        ],
        // Only somebody at war with them who could fight, and whom they can see.
        inTheWay: (unit, player) => {
            const entry = (0, unitTable_1.unitEntry)(unit);
            return ((0, enemies_1.areEnemies)(unit.player(), player, game) &&
                unit.defence().value() > 0 &&
                !(entry === null || entry === void 0 ? void 0 : entry.invisible) &&
                (entry === null || entry === void 0 ? void 0 : entry.invisibleAs) === undefined);
        },
        // A city keeps what it had over, and its Granary what it says of what it took to grow. Ours: the original has to have
        //  stored that much since the Granary was built.
        keptOnGrowth: (cityGrowth) => {
            var _a, _b;
            const stored = cityGrowth.progress().value(), cost = cityGrowth.cost().value();
            // It grew of something else.
            if (stored < cost) {
                return [stored, 'kept'];
            }
            const granary = (0, buildings_1.workingIn)(cityGrowth.city(), game).find(({ entry }) => entry.foodKept !== undefined);
            return [
                stored -
                    cost +
                    Math.floor((cost * ((_a = granary === null || granary === void 0 ? void 0 : granary.entry.foodKept) !== null && _a !== void 0 ? _a : 0)) / 100),
                (_b = granary === null || granary === void 0 ? void 0 : granary.building.name) !== null && _b !== void 0 ? _b : 'kept',
            ];
        },
        produce: (0, production_1.produce)(game),
        inDisorder: (city, yields) => (0, inDisorder_1.inDisorder)(city, yields, game),
    });
    // So that a saved game knows it.
    game.classes.register(CityWorks_1.default);
    (0, registerAvailableSpecialists_1.registerAvailableSpecialists)(game.availableSpecialists);
    game.rules.register(...Object.values({ ...shared, buildingHeld: (0, building_held_1.default)(game) }).flat(), ...(0, can_be_worked_1.default)(game), ...(0, can_found_city_1.default)(game), ...(0, cost_1.default)(game), ...(0, growth_cost_1.default)(game), ...(0, city_tile_yield_1.default)(game), ...(0, yield_1.default)(game), ...(0, yield_modifier_1.default)(game), ...(0, feature_cleared_1.default)(game), ...(0, found_1.default)(game), ...(0, free_specialists_1.default)(game), ...(0, production_1.default)(game), ...(0, specialist_limit_1.default)(game), ...(0, turn_start_1.default)(game));
};
exports.register = register;
(0, exports.register)(core_game_1.defaultGame);
exports.default = exports.register;
//# sourceMappingURL=registerRules.js.map