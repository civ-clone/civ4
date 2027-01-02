"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.isReadyFor = exports.hasRoom = void 0;
const projectTable_1 = require("../projectTable");
const Projects_1 = require("../Projects");
const ship_1 = require("./ship");
const ProjectRegistry_1 = require("../ProjectRegistry");
/** Whether `city`'s player has room for another, besides those their other cities are at work on. */
const hasRoom = (known, city, game) => {
    const { cities, cityBuilds, spaceships } = game, player = city.player(), underWay = cities
        .getByPlayer(player)
        .filter((other) => {
        var _a, _b;
        return other !== city &&
            ((_b = (_a = cityBuilds.getByCity(other)) === null || _a === void 0 ? void 0 : _a.building()) === null || _b === void 0 ? void 0 : _b.item()) ===
                known.item;
    }).length, done = (0, projectTable_1.isPart)(known)
        ? (0, ship_1.countOf)(spaceships.getActiveByPlayer(player), known.item)
        : game
            .extension(ProjectRegistry_1.projectsDone)
            .count(known.item, known.entry.maxGlobalInstances === undefined ? player : null);
    return done + underWay < known.limit;
};
exports.hasRoom = hasRoom;
/** Whether what has to have been done first has been: by anybody, or by this player. */
const isReadyFor = (known, city, game) => {
    var _a, _b;
    const done = game.extension(ProjectRegistry_1.projectsDone), { anyonePrereqProject } = known.entry, first = projectTable_1.projectTable.find(({ entry }) => entry.key === anyonePrereqProject);
    if (first !== undefined && done.count(first.item) === 0) {
        return false;
    }
    return (!(0, projectTable_1.isPart)(known) ||
        (done.count(Projects_1.ApolloProgramme, city.player()) > 0 &&
            // Nor is another built by whoever's has arrived, where the game goes on after that.
            !game.spaceships
                .getBy('player', city.player())
                .some((spaceship) => spaceship.successful() === true) &&
            // Nothing more goes on a ship that has left.
            ((_b = (_a = game.spaceships.getActiveByPlayer(city.player())) === null || _a === void 0 ? void 0 : _a.launched()) !== null && _b !== void 0 ? _b : false) === false));
};
exports.isReadyFor = isReadyFor;
//# sourceMappingURL=mayCarryOut.js.map