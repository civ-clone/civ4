"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.getRules = void 0;
const ship_1 = require("../../lib/ship");
const ComputerLaunch_1 = require("@civ-clone/base-spaceship/lib/Rules/ComputerLaunch");
const ComputerSpaceshipPart_1 = require("@civ-clone/base-spaceship/lib/Rules/ComputerSpaceshipPart");
const Effect_1 = require("@civ-clone/core-rule/Effect");
const projectTable_1 = require("../../projectTable");
/** What computer players build for their ships, and when they go. */
const getRules = ({ spaceships, turn, }) => [
    // What the ship can't go without first, the dearest of it before the rest, then what makes it surer, then quicker.
    new ComputerSpaceshipPart_1.default('civ4-projects:spaceship/computer/part', new Effect_1.default((spaceship, available, building) => {
        var _a, _b;
        const wanted = projectTable_1.partTable
            .filter(({ item }) => available.includes(item))
            .map(({ entry, item, least }) => {
            var _a;
            return ({
                item,
                cost: entry.cost,
                isNeeded: (0, ship_1.countOf)(spaceship, item) +
                    building.filter((other) => other === item).length <
                    least,
                isSurer: ((_a = entry.successRate) !== null && _a !== void 0 ? _a : 0) > 0,
            });
        })
            .sort((a, b) => Number(b.isNeeded) - Number(a.isNeeded) ||
            (a.isNeeded ? b.cost - a.cost : 0) ||
            Number(b.isSurer) - Number(a.isSurer) ||
            b.cost - a.cost);
        return (_b = (_a = wanted[0]) === null || _a === void 0 ? void 0 : _a.item) !== null && _b !== void 0 ? _b : null;
    })),
    // Only one that's sure to arrive goes, unless somebody would beat it there: then it's now or never. But there's no
    //  racing one that's sure to arrive sooner.
    new ComputerLaunch_1.default('civ4-projects:spaceship/computer/launch', new Effect_1.default((spaceship) => {
        const turns = (0, ship_1.flightTurns)(spaceship), ahead = spaceships
            .entries()
            .map((other) => ({ other, left: (0, ship_1.turnsLeft)(other, { turn }) }))
            .filter(({ left }) => left !== null && left <= turns);
        if (ahead.some(({ left, other }) => left < turns && (0, ship_1.chanceOf)(other) === 100)) {
            return false;
        }
        return ahead.length > 0
            ? (0, ship_1.chanceOf)(spaceship) > 0
            : (0, ship_1.chanceOf)(spaceship) === 100;
    })),
];
exports.getRules = getRules;
exports.default = exports.getRules;
//# sourceMappingURL=computer.js.map