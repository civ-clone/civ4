"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.corporations = exports.isRival = exports.corporationCalled = void 0;
const corporations_1 = require("../tables/corporations");
Object.defineProperty(exports, "corporations", { enumerable: true, get: function () { return corporations_1.corporations; } });
const byKey = new Map(corporations_1.corporations.map((entry) => [entry.key, entry]));
/** The corporation the tables call `key`. */
const corporationCalled = (key) => byKey.get(key);
exports.corporationCalled = corporationCalled;
/** Whether two corporations are after any of the same resources: no city has room for both. */
const isRival = ({ key, prereqBonuses }, other) => key !== other.key &&
    prereqBonuses.some((resource) => other.prereqBonuses.includes(resource));
exports.isRival = isRival;
//# sourceMappingURL=corporationTable.js.map