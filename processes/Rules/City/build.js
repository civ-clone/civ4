"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.getRules = void 0;
const processTable_1 = require("../../processTable");
const build_1 = require("@civ-clone/base-city-improvement-rules/lib/build");
/** Each needs its advance. */
const getRules = ({ playerResearch, }) => processTable_1.processTable.map(({ advance, process }) => (0, build_1.siteRule)(`civ4-processes:city/build/${process.name}`, process, (city) => playerResearch.getByPlayer(city.player()).completed(advance)));
exports.getRules = getRules;
exports.default = exports.getRules;
//# sourceMappingURL=build.js.map