"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.getRules = exports.classesNeeded = exports.isValidSite = void 0;
const religionTable_1 = require("../../../religion/religionTable");
const Build_1 = require("@civ-clone/core-city-build/Rules/Build");
const buildingTable_1 = require("../../buildingTable");
const buildings_1 = require("../../lib/buildings");
const religions_1 = require("../../../religion/lib/religions");
const corporationTable_1 = require("../../../corporations/corporationTable");
const found_1 = require("../../../corporations/lib/found");
const onTile_1 = require("../../../world/lib/onTile");
const Criterion_1 = require("@civ-clone/core-rule/Criterion");
const Effect_1 = require("@civ-clone/core-rule/Effect");
const NationalWonders_1 = require("../../NationalWonders");
const Yields_1 = require("../../../world/Yields");
const isByWater_1 = require("../../../world/lib/isByWater");
const buildRules_1 = require("@civ-clone/base-wonder/lib/buildRules");
const defines_1 = require("../../../tables/defines");
const ever_1 = require("../../lib/ever");
const latitude_1 = require("../../../world/lib/latitude");
const build_1 = require("@civ-clone/base-city-improvement-rules/lib/build");
const oneEach_1 = require("@civ-clone/base-wonder/lib/oneEach");
const worldSize_1 = require("../../../world/lib/worldSize");
/** Whether a building of `entry`'s may stand where `tile` is: by the sea, by a river, or on land enough. */
const isValidSite = ({ entry }, tile, game) => {
    var _a, _b, _c;
    const size = (_a = entry.minAreaSize) !== null && _a !== void 0 ? _a : 1, byRiver = () => (0, onTile_1.isOnRiver)(tile, game.terrainFeatures);
    // With both, either does.
    return entry.water
        ? (entry.river === true && byRiver()) || (0, isByWater_1.isByWater)(tile, size)
        : ((_c = (_b = game.landMasses.getByTile(tile)) === null || _b === void 0 ? void 0 : _b.tiles().length) !== null && _c !== void 0 ? _c : 0) >= size &&
            (!entry.river || byRiver());
};
exports.isValidSite = isValidSite;
/**
 * How many of each other class `player` needs in their cities to build another of `known`: a Cathedral two Temples and a
 *  second one four, but a national wonder the same however many it's asked for.
 */
const classesNeeded = ({ entry, kind, limit }, city, game) => {
    var _a;
    return Object.entries((_a = entry.prereqBuildingClasses) !== null && _a !== void 0 ? _a : {}).map(([key, count]) => {
        var _a;
        return [
            key,
            Math.floor((count *
                (100 +
                    ((_a = (0, worldSize_1.worldSizeOf)(game.landMasses).buildingClassPrereqModifier) !== null && _a !== void 0 ? _a : 0))) /
                100) * (limit === null ? (0, buildings_1.countOf)(city.player(), kind.key, game) + 1 : 1),
        ];
    });
};
exports.classesNeeded = classesNeeded;
/** What a city may build, besides what each thing needs (`Requirements`). */
const getRules = (game) => [
    (0, build_1.notBuiltRule)('civ4-buildings:city/build/not-built', game.cityImprovements),
    (0, buildRules_1.builtOnceRule)('civ4-buildings', game.wonders, game.cityImprovements),
    ...(0, oneEach_1.oneEachRules)('civ4-buildings', NationalWonders_1.NationalWonder, Yields_1.Production, game),
    // A city has room for only so many national wonders.
    new Build_1.Build('civ4-buildings:city/build/national-wonders', NationalWonders_1.NationalWonder, new Criterion_1.default((city, BuildItem) => Object.prototype.isPrototypeOf.call(NationalWonders_1.NationalWonder, BuildItem)), new Effect_1.default((city) => new Criterion_1.default(() => (0, buildings_1.buildingsIn)(city, game).filter(({ kind, limit }) => limit === 'nation' && !kind.noLimit).length < defines_1.defines.MAX_NATIONAL_WONDERS_PER_CITY))),
    ...buildingTable_1.buildingTable.flatMap((known) => {
        const { building, entry, kind, limit } = known, rule = (name, allows) => (0, build_1.siteRule)(`civ4-buildings:city/build/${name}/${building.name}`, building, allows);
        return [
            rule('own-version', (city) => { var _a; return ((_a = (0, buildings_1.versionFor)(city.player(), kind)) === null || _a === void 0 ? void 0 : _a.building) === building; }),
            ...(entry.water || entry.river || entry.minAreaSize
                ? [rule('site', (city) => (0, exports.isValidSite)(known, city.tile(), game))]
                : []),
            ...(entry.maxLatitude !== undefined
                ? [
                    rule('latitude', (city) => (0, latitude_1.latitudeOf)(city.tile(), city.tile().map()) <= entry.maxLatitude),
                ]
                : []),
            // One city of a player's at a time goes about a wonder.
            ...(limit !== null
                ? [
                    rule('under-way', (city) => !game.cityBuilds.some((other) => {
                        var _a;
                        return other.city() !== city &&
                            other.city().player() === city.player() &&
                            !other.city().destroyed() &&
                            ((_a = other.building()) === null || _a === void 0 ? void 0 : _a.item()) === building;
                    })),
                ]
                : []),
            ...(entry.prereqReligion !== undefined
                ? [
                    rule('religion', (city) => (0, religions_1.hasReligion)(city, entry.prereqReligion, game)),
                ]
                : []),
            // A shrine only stands where its religion began.
            ...(entry.holyCity !== undefined
                ? [
                    rule('holy-city', (city) => (0, religions_1.isHolyCity)(city, (0, religionTable_1.religionCalled)(entry.holyCity), game)),
                ]
                : []),
            // A corporation's are its headquarters, where there's something for it to work with.
            ...(entry.foundsCorporation !== undefined
                ? [
                    rule('corporation', (city) => (0, found_1.mayBeFoundedIn)(city, (0, corporationTable_1.corporationCalled)(entry.foundsCorporation), game)),
                ]
                : []),
            ...(entry.governmentCenter
                ? [
                    rule('one-government', (city) => (0, buildings_1.buildingsIn)(city, game).every((has) => !has.entry.governmentCenter)),
                ]
                : []),
            ...(entry.citiesPrereq !== undefined
                ? [
                    rule('cities', (city) => game.cities.getByPlayer(city.player()).length >=
                        entry.citiesPrereq),
                ]
                : []),
            ...(entry.prereqBuildingClasses !== undefined
                ? [
                    rule('several', (city) => (0, exports.classesNeeded)(known, city, game).every(([key, count]) => (0, buildings_1.countOf)(city.player(), key, game) >= count)),
                ]
                : []),
            ...(entry.levelPrereq !== undefined
                ? [
                    rule('veteran', (city) => (0, ever_1.bestLevelEver)(city.player(), game) >= entry.levelPrereq),
                ]
                : []),
            ...(entry.stateReligion
                ? [rule('state-religion', (city) => (0, religions_1.hasStateReligion)(city, game))]
                : []),
            ...(entry.teamsPrereq !== undefined
                ? [
                    rule('civilizations', () => (0, ever_1.civilizationsEver)(game) >= entry.teamsPrereq),
                ]
                : []),
        ];
    }),
];
exports.getRules = getRules;
exports.default = exports.getRules;
//# sourceMappingURL=build.js.map