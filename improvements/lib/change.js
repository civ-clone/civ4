"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.improvementChanged = void 0;
const forgetYields_1 = require("../../world/lib/forgetYields");
const improvementTable_1 = require("../improvementTable");
const irrigation_1 = require("./irrigation");
/** Has what `tile` makes worked out again now that `improvement` is there or has gone, and what the water of a farm came to. */
const improvementChanged = (game, tile, improvement) => {
    var _a;
    return (0, forgetYields_1.forgetYields)(game, ...(((_a = (0, improvementTable_1.knownImprovement)(improvement)) === null || _a === void 0 ? void 0 : _a.entry.carriesIrrigation)
        ? (0, irrigation_1.watered)(game, tile)
        : [tile]));
};
exports.improvementChanged = improvementChanged;
exports.default = exports.improvementChanged;
//# sourceMappingURL=change.js.map