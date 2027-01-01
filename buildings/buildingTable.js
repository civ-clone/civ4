"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.usualOf = exports.buildingCalled = exports.knownBuilding = exports.buildingTable = void 0;
const specialBuildings_1 = require("../tables/specialBuildings");
const classes = require("./Buildings");
const buildingClasses_1 = require("../tables/buildingClasses");
const buildings_1 = require("../tables/buildings");
// The classes that are called something else here, as games that had them first do.
const named = {
    Harbor: 'Harbour',
    Market: 'Marketplace',
    PublicTransportation: 'MassTransit',
    Walls: 'CityWalls',
}, classOf = (key) => {
    var _a;
    return classes[(_a = named[key]) !== null && _a !== void 0 ? _a : key.replace(/^The(?=[A-Z])/, '')];
};
/** A Temple is a Temple whoever's it is: what goes for all of its sort goes for `entry` too. */
const withItsSort = (entry) => {
    var _a;
    const sort = specialBuildings_1.specialBuildings.find(({ key }) => key === entry.specialBuildingType);
    return sort === undefined
        ? entry
        : {
            ...entry,
            ...(sort.techPrereq === undefined
                ? {}
                : { techTypes: [...((_a = entry.techTypes) !== null && _a !== void 0 ? _a : []), sort.techPrereq] }),
            ...(sort.obsoleteTech === undefined
                ? {}
                : { obsoleteTech: sort.obsoleteTech }),
            ...(sort.productionTraits === undefined
                ? {}
                : {
                    productionTraits: {
                        ...entry.productionTraits,
                        ...sort.productionTraits,
                    },
                }),
        };
};
/** Every building and wonder, in the order the game lists them. */
exports.buildingTable = buildings_1.buildings.map((row) => {
    const entry = withItsSort(row), kind = buildingClasses_1.buildingClasses.find(({ key }) => key === entry.buildingClass);
    return {
        building: classOf(entry.key),
        entry,
        kind,
        limit: kind.maxGlobalInstances !== undefined
            ? 'world'
            : kind.maxPlayerInstances !== undefined
                ? 'nation'
                : null,
    };
});
const byClass = new Map(exports.buildingTable.map((known) => [known.building, known])), byKey = new Map(exports.buildingTable.map((known) => [known.entry.key, known]));
/** What the tables have of `building`, or nothing for one an add-on brings. */
const knownBuilding = (building) => {
    var _a;
    return (_a = byClass.get(typeof building === 'function' ? building : building.constructor)) !== null && _a !== void 0 ? _a : null;
};
exports.knownBuilding = knownBuilding;
/** The building the tables call `key`. */
const buildingCalled = (key) => {
    const known = byKey.get(key);
    if (known === undefined) {
        throw new TypeError(`There is no building called ${key}.`);
    }
    return known;
};
exports.buildingCalled = buildingCalled;
/** What most civilizations build of the class the tables call `key`. */
const usualOf = (key) => (0, exports.buildingCalled)(buildingClasses_1.buildingClasses.find((kind) => kind.key === key).defaultBuilding);
exports.usualOf = usualOf;
exports.default = exports.buildingTable;
//# sourceMappingURL=buildingTable.js.map