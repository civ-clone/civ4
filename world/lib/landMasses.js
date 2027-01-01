"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.surveyLand = exports.landMassesOf = exports.bodiesOf = void 0;
const LandMass_1 = require("@civ-clone/core-world/LandMass");
/** Each stretch of `world`'s land and each of its water, whichever way its tiles touch. */
const bodiesOf = (world) => {
    const seen = new Set();
    return world.entries().flatMap((start) => {
        if (seen.has(start)) {
            return [];
        }
        const body = new Set([start]);
        for (const tile of body) {
            seen.add(tile);
            tile
                .getNeighbours()
                .filter((beside) => beside.isWater() === start.isWater())
                .forEach((beside) => body.add(beside));
        }
        return [body];
    });
};
exports.bodiesOf = bodiesOf;
/** Each stretch of `world`'s land. */
const landMassesOf = (world) => (0, exports.bodiesOf)(world).filter((body) => [...body][0].isLand());
exports.landMassesOf = landMassesOf;
/** Works out `world`'s land masses again, as they were before its lakes were filled and others added. */
const surveyLand = (world, landMassRegistry) => {
    landMassRegistry.unregister(...landMassRegistry
        .entries()
        .filter((mass) => { var _a; return ((_a = mass.tiles()[0]) === null || _a === void 0 ? void 0 : _a.map()) === world; }));
    landMassRegistry.register(...(0, exports.landMassesOf)(world).map((body) => new LandMass_1.default([...body])));
};
exports.surveyLand = surveyLand;
exports.default = exports.surveyLand;
//# sourceMappingURL=landMasses.js.map