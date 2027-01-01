"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.workerJobs = void 0;
const Actions = require("./Actions");
const Busies = require("./Busy");
const builds_1 = require("../tables/builds");
const improvementTable_1 = require("../improvements/improvementTable");
const BuildingMine_1 = require("@civ-clone/base-unit-action-build-mine/Rules/BuildingMine");
const BuildingRailroad_1 = require("@civ-clone/base-unit-action-build-railroad/Rules/BuildingRailroad");
const BuildingRoad_1 = require("@civ-clone/base-unit-action-build-road/Rules/BuildingRoad");
const shared = {
    BuildMine: BuildingMine_1.default,
    BuildRailroad: BuildingRailroad_1.default,
    BuildRoad: BuildingRoad_1.default,
};
/** Every job there is, in the order the game lists them. */
exports.workerJobs = builds_1.builds.map((build) => {
    var _a, _b;
    const made = [...improvementTable_1.improvementTable, ...improvementTable_1.routeTable].find((known) => { var _a; return ((_a = known.build) === null || _a === void 0 ? void 0 : _a.key) === build.key; }), name = made === undefined ? build.key : `Build${build.key}`;
    return {
        job: Actions[name],
        busy: (_a = shared[name]) !== null && _a !== void 0 ? _a : Busies[made === undefined
            ? name.replace(/^Remove/, 'Removing').replace(/^Scrub/, 'Scrubbing')
            : name.replace(/^Build/, 'Building')],
        build,
        improvement: (_b = made === null || made === void 0 ? void 0 : made.improvement) !== null && _b !== void 0 ? _b : null,
    };
});
exports.default = exports.workerJobs;
//# sourceMappingURL=workerJobs.js.map