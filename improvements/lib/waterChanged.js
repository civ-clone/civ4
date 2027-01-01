"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.waterChanged = void 0;
const forgetYields_1 = require("../../world/lib/forgetYields");
const irrigation_1 = require("./irrigation");
/** Has what each of `tiles` makes worked out again, and what every tile does that water may reach by them. */
const waterChanged = (game, ...tiles) => (0, forgetYields_1.default)(game, ...(0, irrigation_1.watered)(game, ...tiles));
exports.waterChanged = waterChanged;
exports.default = exports.waterChanged;
//# sourceMappingURL=waterChanged.js.map