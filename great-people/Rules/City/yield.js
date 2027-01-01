"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.getRules = void 0;
const Criterion_1 = require("@civ-clone/core-rule/Criterion");
const Effect_1 = require("@civ-clone/core-rule/Effect");
const GreatPersonJoinedYield_1 = require("@civ-clone/base-unit-action-great-person/Rules/GreatPersonJoinedYield");
const Yield_1 = require("@civ-clone/core-city/Rules/Yield");
const points_1 = require("../../lib/points");
const greatPeopleTable_1 = require("../../greatPeopleTable");
const specialists_1 = require("../../../city/lib/specialists");
const yieldTypes_1 = require("../../../city/lib/yieldTypes");
const getRules = (game) => [
    new Yield_1.default('civ4-great-people:city/yield/points', new Effect_1.default((city) => (0, points_1.greatPeoplePoints)(city, game).map(([Points, amount]) => new Points(amount, 'great-people')))),
    // Those who have settled, who are as good as any specialist at what their kind are good at, and more.
    ...greatPeopleTable_1.greatPeopleTable.map(({ kind, settled }) => new GreatPersonJoinedYield_1.default(`civ4-great-people:great-person/joined-yield/${settled.key}`, new Criterion_1.default((city, Kind) => Kind === kind), new Effect_1.default((city, Kind, count) => {
        const made = (0, specialists_1.makes)(city, { entry: settled }, game);
        Object.entries((0, specialists_1.makesBesides)(city, game)).forEach(([type, amount]) => {
            var _a;
            made[type] = ((_a = made[type]) !== null && _a !== void 0 ? _a : 0) + amount;
        });
        return (0, yieldTypes_1.yieldsOf)(Object.fromEntries(Object.entries(made).map(([type, amount]) => [
            type,
            amount * count,
        ])), settled.key);
    }))),
];
exports.getRules = getRules;
exports.default = exports.getRules;
//# sourceMappingURL=yield.js.map