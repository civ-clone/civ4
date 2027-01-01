"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.getRules = exports.WONDER = void 0;
const goldenAge_1 = require("@civ-clone/base-golden-age/goldenAge");
const Created_1 = require("@civ-clone/core-city-improvement/Rules/Created");
const Criterion_1 = require("@civ-clone/core-rule/Criterion");
const Effect_1 = require("@civ-clone/core-rule/Effect");
const GoldenAgeEnded_1 = require("@civ-clone/base-golden-age/Rules/GoldenAgeEnded");
const GoldenAgeLength_1 = require("@civ-clone/base-golden-age/Rules/GoldenAgeLength");
const GoldenAgeRequirement_1 = require("@civ-clone/base-golden-age/Rules/GoldenAgeRequirement");
const GoldenAgeStarted_1 = require("@civ-clone/base-golden-age/Rules/GoldenAgeStarted");
const Priorities_1 = require("@civ-clone/core-rule/Priorities");
const Yields_1 = require("../../../world/Yields");
const Yields_2 = require("../../../city/Yields");
const styles_1 = require("@civ-clone/base-golden-age/styles");
const defines_1 = require("../../../tables/defines");
const revolution_1 = require("../../../civics/lib/revolution");
const GoldenAgesStarted_1 = require("@civ-clone/base-golden-age/GoldenAgesStarted");
const buildingTable_1 = require("../../../buildings/buildingTable");
const buildings_1 = require("../../../buildings/lib/buildings");
/** A golden age that a wonder began. */
exports.WONDER = 'wonder';
const prefix = 'civ4-great-people';
const getRules = (game) => [
    new GoldenAgeLength_1.default(`${prefix}:golden-age/length`, new Effect_1.default((player) => Math.floor((defines_1.defines.GOLDEN_AGE_LENGTH *
        Math.max(0, (0, buildings_1.workingFor)(player, game).reduce((total, { entry }) => { var _a; return total + ((_a = entry.goldenAgeModifier) !== null && _a !== void 0 ? _a : 0); }, 100))) /
        100))),
    // One more for each that great people have begun. Those that wonders did don't count.
    new GoldenAgeRequirement_1.default(`${prefix}:golden-age/requirement`, new Effect_1.default((player) => defines_1.defines.BASE_GOLDEN_AGE_UNITS +
        defines_1.defines.GOLDEN_AGE_UNITS_MULTIPLIER *
            game.extension(GoldenAgesStarted_1.goldenAgesStarted).count(player, goldenAge_1.GREAT_PEOPLE))),
    ...(0, styles_1.civ4Production)(game, {
        prefix,
        priority: new Priorities_1.Low(),
        YieldTypes: [Yields_1.Production, Yields_2.Trade],
    }),
    new Created_1.default(`${prefix}:city-improvement/created/golden-age`, new Priorities_1.Low(), new Criterion_1.default((building) => { var _a; return ((_a = (0, buildingTable_1.knownBuilding)(building)) === null || _a === void 0 ? void 0 : _a.entry.goldenAge) === true; }), new Effect_1.default((building, city) => {
        (0, goldenAge_1.startGoldenAge)(city.player(), exports.WONDER, game);
    })),
    new GoldenAgeStarted_1.default(`${prefix}:golden-age/started`, new Effect_1.default((player, cause, turns, extended) => {
        (0, revolution_1.endAnarchy)(player, game);
        game.engine.emit('great-people:golden-age-started', player, cause, turns, extended);
    })),
    new GoldenAgeEnded_1.default(`${prefix}:golden-age/ended`, new Effect_1.default((player) => {
        game.engine.emit('great-people:golden-age-ended', player);
    })),
];
exports.getRules = getRules;
exports.default = exports.getRules;
//# sourceMappingURL=goldenAge.js.map