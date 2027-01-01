"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.promotionOf = exports.promotionEntriesOf = exports.promotionTable = void 0;
const classes = require("./Promotions");
const promotions_1 = require("../tables/promotions");
const advanceTable_1 = require("../science/advanceTable");
const promotions_2 = require("@civ-clone/core-unit-promotion/promotions");
/** Every promotion, in the order the game lists them. */
exports.promotionTable = promotions_1.promotions.map((entry) => ({
    promotion: classes[`${entry.key}Promotion`],
    entry,
    advance: entry.techPrereq === undefined
        ? null
        : (0, advanceTable_1.advanceOf)(entry.techPrereq),
}));
const entries = new Map(exports.promotionTable.map(({ promotion, entry }) => [promotion, entry]));
/** What the table says of each of `unit`'s promotions. */
const promotionEntriesOf = (unit, { unitImprovements }) => (0, promotions_2.promotionsOf)(unit, { unitImprovementRegistry: unitImprovements }).flatMap(({ constructor }) => { var _a; return (_a = entries.get(constructor)) !== null && _a !== void 0 ? _a : []; });
exports.promotionEntriesOf = promotionEntriesOf;
/** The class `key` is, as the tables name it. */
const promotionOf = (key) => exports.promotionTable.find(({ entry }) => entry.key === key).promotion;
exports.promotionOf = promotionOf;
//# sourceMappingURL=promotionTable.js.map