"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.getRules = void 0;
const Build_1 = require("@civ-clone/core-city-build/Rules/Build");
const projectTable_1 = require("../../projectTable");
const mayCarryOut_1 = require("../../lib/mayCarryOut");
const Criterion_1 = require("@civ-clone/core-rule/Criterion");
const Effect_1 = require("@civ-clone/core-rule/Effect");
const Priorities_1 = require("@civ-clone/core-rule/Priorities");
const ProcessYield_1 = require("@civ-clone/core-city/Rules/ProcessYield");
const Yields_1 = require("../../../world/Yields");
const isBarbarian_1 = require("@civ-clone/base-civilization-barbarian/isBarbarian");
const projectTable_2 = require("../../projectTable");
/** What a city may carry out, besides the advance each needs (`Requirements`). */
const getRules = (game) => {
    const rule = (name, known, allows) => new Build_1.Build(`civ4-projects:city/build/${name}/${known.item.name}`, known.item, new Criterion_1.default((city, BuildItem) => BuildItem === known.item), new Effect_1.default((city) => new Criterion_1.default(() => allows(city))));
    return [
        ...[...projectTable_1.projectTable, ...projectTable_1.partTable].flatMap((known) => [
            rule('room', known, (city) => (0, mayCarryOut_1.hasRoom)(known, city, game)),
            rule('ready', known, (city) => !(0, isBarbarian_1.default)(city.player()) && (0, mayCarryOut_1.isReadyFor)(known, city, game)),
        ]),
        // What somebody else has done meanwhile, or a ship that has left, is no longer worked on, and none of the turn's
        //  production goes into it.
        new ProcessYield_1.default('civ4-projects:city/process-yield/drop', new Priorities_1.High(), new Criterion_1.default((cityYield) => cityYield instanceof Yields_1.Production), new Criterion_1.default((cityYield, city) => {
            var _a, _b;
            const item = (_b = (_a = game.cityBuilds.getByCity(city)) === null || _a === void 0 ? void 0 : _a.building()) === null || _b === void 0 ? void 0 : _b.item();
            return item !== undefined && (0, projectTable_2.knownProject)(item) !== null;
        }), new Effect_1.default((cityYield, city) => game.cityBuilds.getByCity(city).revalidate())),
    ];
};
exports.getRules = getRules;
exports.default = exports.getRules;
//# sourceMappingURL=build.js.map