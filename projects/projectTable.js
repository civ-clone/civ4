"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.isPart = exports.knownProject = exports.FLIGHT_TURNS = exports.partTable = exports.projectTable = void 0;
const Projects_1 = require("./Projects");
const projects_1 = require("../tables/projects");
const Parts_1 = require("@civ-clone/base-spaceship/lib/Parts");
const victories_1 = require("../tables/victories");
const SPACE_RACE = 'SpaceRace', classes = {
    ApolloProgram: Projects_1.ApolloProgramme,
    SDI: Projects_1.StrategicDefenceInitiative,
    TheInternet: Projects_1.Internet,
    TheManhattanProject: Projects_1.ManhattanProject,
}, parts = {
    SSCasing: Parts_1.SpaceshipCasing,
    SSCockpit: Parts_1.SpaceshipCockpit,
    SSDockingBay: Parts_1.SpaceshipDockingBay,
    SSEngine: Parts_1.SpaceshipEngine,
    SSLifeSupport: Parts_1.SpaceshipLifeSupport,
    SSStasisChamber: Parts_1.SpaceshipStasisChamber,
    SSThrusters: Parts_1.SpaceshipThrusters,
};
exports.projectTable = projects_1.projects
    .filter(({ spaceship }) => !spaceship)
    .map((entry) => {
    var _a;
    return ({
        item: classes[entry.key],
        entry,
        limit: (_a = entry.maxGlobalInstances) !== null && _a !== void 0 ? _a : entry.maxTeamInstances,
    });
});
exports.partTable = projects_1.projects
    .filter(({ spaceship }) => spaceship)
    .map((entry) => {
    var _a, _b;
    return ({
        item: parts[entry.key],
        entry,
        limit: entry.maxTeamInstances,
        least: (_b = (_a = entry.victoryMinThresholds) === null || _a === void 0 ? void 0 : _a[SPACE_RACE]) !== null && _b !== void 0 ? _b : entry.victoryThresholds[SPACE_RACE],
    });
});
/** How many turns a ship with every part takes to arrive. */
exports.FLIGHT_TURNS = victories_1.victories.find(({ key }) => key === SPACE_RACE)
    .victoryDelayTurns;
const byClass = new Map([...exports.projectTable, ...exports.partTable].map((known) => [known.item, known]));
/** What the tables say of `item`, if it's one of these. */
const knownProject = (item) => { var _a; return (_a = byClass.get(item)) !== null && _a !== void 0 ? _a : null; };
exports.knownProject = knownProject;
const isPart = (known) => 'least' in known;
exports.isPart = isPart;
//# sourceMappingURL=projectTable.js.map