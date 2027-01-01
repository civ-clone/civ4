"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.grownUp = exports.knownRoute = exports.knownImprovement = exports.routeTable = exports.improvementTable = void 0;
const tileImprovements = require("./TileImprovements");
const builds_1 = require("../tables/builds");
const improvements_1 = require("../tables/improvements");
const routes_1 = require("../tables/routes");
const classOf = (key) => tileImprovements[key];
/** Everything people make of a tile. The table also has what a worked tile looks like, ruins and villages to find, which aren't. */
exports.improvementTable = improvements_1.improvements
    .filter(({ key }) => classOf(key) !== undefined)
    .map((entry) => {
    var _a;
    return ({
        improvement: classOf(entry.key),
        entry,
        build: (_a = builds_1.builds.find(({ improvementType }) => improvementType === entry.key)) !== null && _a !== void 0 ? _a : null,
    });
});
exports.routeTable = routes_1.routes.map((entry) => ({
    improvement: classOf(entry.key),
    entry,
    build: builds_1.builds.find(({ routeType }) => routeType === entry.key),
}));
const knownImprovement = (improvement) => {
    var _a;
    return (_a = exports.improvementTable.find(({ improvement: ImprovementType }) => improvement === ImprovementType || improvement instanceof ImprovementType)) !== null && _a !== void 0 ? _a : null;
};
exports.knownImprovement = knownImprovement;
const knownRoute = (improvement) => {
    var _a;
    return (_a = exports.routeTable.find(({ improvement: ImprovementType }) => improvement === ImprovementType || improvement instanceof ImprovementType)) !== null && _a !== void 0 ? _a : null;
};
exports.knownRoute = knownRoute;
/** The last of what `known` grows into: itself, if it doesn't grow. */
const grownUp = (known) => {
    const next = exports.improvementTable.find(({ entry }) => entry.key === known.entry.improvementUpgrade);
    return next === undefined ? known : (0, exports.grownUp)(next);
};
exports.grownUp = grownUp;
//# sourceMappingURL=improvementTable.js.map