"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.getRules = void 0;
const Created_1 = require("@civ-clone/core-city/Rules/Created");
const Effect_1 = require("@civ-clone/core-rule/Effect");
const FeatureCleared_1 = require("../../../improvements/Rules/FeatureCleared");
const Priorities_1 = require("@civ-clone/core-rule/Priorities");
const terrainTable_1 = require("../../../world/terrainTable");
/** Whatever grows where a city is founded goes, and is no use to it. */
const getRules = ({ rules, terrainFeatures, }) => [
    new Created_1.default('civ4-city:city/created/clear-feature', new Priorities_1.High(), new Effect_1.default((city) => terrainFeatures
        .getByTerrain(city.tile().terrain())
        .map((feature) => { var _a; return (_a = (0, terrainTable_1.featureEntry)(feature)) === null || _a === void 0 ? void 0 : _a.key; })
        .filter((key) => key !== undefined)
        .forEach((key) => {
        rules.process(FeatureCleared_1.default, city.tile(), key, null);
    }))),
];
exports.getRules = getRules;
exports.default = exports.getRules;
//# sourceMappingURL=found.js.map