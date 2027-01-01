"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.currentWorld = void 0;
/** The world being played on: there is one, and the land masses are of it. `null` before it's made. */
const currentWorld = (landMassRegistry) => {
    var _a, _b, _c;
    return (_c = (_b = (_a = landMassRegistry.entries()[0]) === null || _a === void 0 ? void 0 : _a.tiles()[0]) === null || _b === void 0 ? void 0 : _b.map()) !== null && _c !== void 0 ? _c : null;
};
exports.currentWorld = currentWorld;
exports.default = exports.currentWorld;
//# sourceMappingURL=currentWorld.js.map