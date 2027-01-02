"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.healthLeft = exports.roomFor = void 0;
const Yields_1 = require("../../happiness/Yields");
const Yields_2 = require("../../health/Yields");
const reduceYields_1 = require("@civ-clone/core-yield/lib/reduceYields");
/** How many more people there's room for in a city that makes `yields` before one of them would be angry: less than 0 with some who are already. */
const roomFor = (yields) => (0, reduceYields_1.reduceYield)(yields, Yields_1.Happiness) - (0, reduceYields_1.reduceYield)(yields, Yields_1.Unhappiness);
exports.roomFor = roomFor;
/** How many more it has before they'd be ill. */
const healthLeft = (yields) => (0, reduceYields_1.reduceYield)(yields, Yields_2.Health) - (0, reduceYields_1.reduceYield)(yields, Yields_2.Unhealthiness);
exports.healthLeft = healthLeft;
//# sourceMappingURL=room.js.map