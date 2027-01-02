"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.suits = exports.featureEntry = exports.terrainEntry = exports.featureTable = exports.terrainTable = void 0;
const byClass_1 = require("../lib/byClass");
const features = require("./TerrainFeatures");
const terrainClasses = require("./Terrains");
const features_1 = require("../tables/features");
const terrains_1 = require("../tables/terrains");
/** What the tables call each of these otherwise. Hill isn't among the terrains here, but lies over one. */
const named = { Peak: 'Mountains' };
/** Every terrain with what the table says of it, in the order the game lists them. */
exports.terrainTable = terrains_1.terrains
    .filter(({ key }) => key !== 'Hill')
    .map((entry) => {
    var _a;
    return ({
        terrain: terrainClasses[(_a = named[entry.key]) !== null && _a !== void 0 ? _a : entry.key],
        entry,
    });
});
/** The same of what grows or lies on the ground. */
exports.featureTable = features_1.features.map((entry) => ({
    feature: features[entry.key === 'Ice' ? 'SeaIce' : entry.key],
    entry,
}));
const ofTerrain = (0, byClass_1.default)(exports.terrainTable, ({ terrain }) => terrain), ofFeature = (0, byClass_1.default)(exports.featureTable, ({ feature }) => feature);
/** What the table says of `terrain`, or nothing of one an add-on brings. */
const terrainEntry = (terrain) => { var _a, _b; return (_b = (_a = ofTerrain(terrain)) === null || _a === void 0 ? void 0 : _a.entry) !== null && _b !== void 0 ? _b : null; };
exports.terrainEntry = terrainEntry;
/** And of `feature`: nothing of a Hill, a river or a resource, which aren't the table's. */
const featureEntry = (feature) => { var _a, _b; return (_b = (_a = ofFeature(feature)) === null || _a === void 0 ? void 0 : _a.entry) !== null && _b !== void 0 ? _b : null; };
exports.featureEntry = featureEntry;
/** Whether the table lets `FeatureType` be on `terrain`. */
const suits = (FeatureType, terrain) => {
    var _a, _b, _c;
    const key = (_a = (0, exports.terrainEntry)(terrain)) === null || _a === void 0 ? void 0 : _a.key;
    return (key !== undefined &&
        ((_c = (_b = exports.featureTable.find(({ feature }) => feature === FeatureType)) === null || _b === void 0 ? void 0 : _b.entry.terrainBooleans) === null || _c === void 0 ? void 0 : _c[key]) === 1);
};
exports.suits = suits;
//# sourceMappingURL=terrainTable.js.map