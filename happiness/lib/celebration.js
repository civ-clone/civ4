"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.isCelebrating = exports.LEADER_CELEBRATION = void 0;
const cityStatus_1 = require("@civ-clone/base-city-happiness-status/lib/cityStatus");
/** Recorded in the save for a city celebrating "We Love the King Day". */
exports.LEADER_CELEBRATION = 'civ4-happiness:leader-celebration';
/** Whether `city` celebrates "We Love the King Day", and so costs nothing. */
const isCelebrating = (city, { pendingEffects }) => (0, cityStatus_1.cityStatus)(exports.LEADER_CELEBRATION, city, pendingEffects) !== null;
exports.isCelebrating = isCelebrating;
exports.default = exports.isCelebrating;
//# sourceMappingURL=celebration.js.map