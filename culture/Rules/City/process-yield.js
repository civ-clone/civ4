"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.getRules = void 0;
const borders_1 = require("../../lib/borders");
const Yields_1 = require("../../../city/Yields");
const cultureLevels_1 = require("../../../tables/cultureLevels");
const cityCulture_1 = require("../../lib/cityCulture");
const processTable_1 = require("../../../processes/processTable");
const Criterion_1 = require("@civ-clone/core-rule/Criterion");
const Effect_1 = require("@civ-clone/core-rule/Effect");
const Priorities_1 = require("@civ-clone/core-rule/Priorities");
const ProcessYield_1 = require("@civ-clone/core-city/Rules/ProcessYield");
const reduceYields_1 = require("@civ-clone/core-yield/lib/reduceYields");
/** One that makes culture instead of building has done what it was for once its borders grow. */
const endCultureProcess = (city, { cityBuilds }) => {
    var _a, _b;
    const build = cityBuilds.getByCity(city);
    if ((_b = (0, processTable_1.knownProcess)((_a = build === null || build === void 0 ? void 0 : build.building()) === null || _a === void 0 ? void 0 : _a.item())) === null || _b === void 0 ? void 0 : _b.entry.productionToCommerceModifiers.culture) {
        build.cancel();
    }
};
/** A city's culture is felt about it as its food is brought in, once its own share is gathered (`base-yield-culture`). */
const getRules = (game) => [
    new ProcessYield_1.default('civ4-culture:city/process-yield/spread', new Priorities_1.Low(), new Criterion_1.default((cityYield) => cityYield instanceof Yields_1.Food), new Effect_1.default((cityYield, city, yields) => {
        if (city.destroyed()) {
            return;
        }
        const made = (0, reduceYields_1.reduceYield)(yields, Yields_1.Culture), level = (0, cityCulture_1.levelOf)(city, game), 
        // To the hundredth, as it's counted.
        before = Math.round(((0, cityCulture_1.cultureOf)(city, game) - made) * 100) / 100;
        (0, borders_1.spreadCulture)(city, made, game);
        if (level > (0, cityCulture_1.levelFor)(Math.max(0, before))) {
            game.engine.emit('city:culture-grown', city, cultureLevels_1.cultureLevels[level].key);
            endCultureProcess(city, game);
        }
    })),
];
exports.getRules = getRules;
exports.default = exports.getRules;
//# sourceMappingURL=process-yield.js.map