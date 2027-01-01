"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.routeOrders = void 0;
const Actions_1 = require("../Actions");
const Terraforms_1 = require("@civ-clone/base-unit-trait-terraforms/Terraforms");
const advanceTable_1 = require("../../science/advanceTable");
const routeOrders_1 = require("@civ-clone/base-unit-action-build-route/lib/routeOrders");
const improvementTable_1 = require("../../improvements/improvementTable");
const needs = (key) => (0, advanceTable_1.advanceOf)(improvementTable_1.routeTable.find(({ entry }) => entry.key === key).build.prereqTech), ordersFor = (0, routeOrders_1.routeOrders)([
    [Actions_1.RoadTo, needs('Road')],
    [Actions_1.RailroadTo, needs('Railroad')],
], Terraforms_1.default);
/** The roads `unit` may be told to build all the way to a tile. */
const routeOrders = (unit, playerResearchRegistry) => ordersFor(unit, playerResearchRegistry);
exports.routeOrders = routeOrders;
exports.default = exports.routeOrders;
//# sourceMappingURL=routeOrders.js.map