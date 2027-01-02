"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.knownResource = exports.resourceTable = void 0;
const byClass_1 = require("../lib/byClass");
const resources = require("./Resources");
const bonuses_1 = require("../tables/bonuses");
const advanceTable_1 = require("../science/advanceTable");
// The classes that are called something else here, as games that had them first do.
const named = {
    Aluminum: 'Aluminium',
    Cow: 'Cattle',
    Dye: 'Dyes',
    Fur: 'Furs',
    Spices: 'Spice',
    Whale: 'Whales',
}, advanceIf = (key) => key === undefined ? null : (0, advanceTable_1.advanceOf)(key);
/** Every resource, in the order the game lists them. */
exports.resourceTable = bonuses_1.bonuses.map((entry) => {
    var _a;
    return ({
        resource: resources[(_a = named[entry.key]) !== null && _a !== void 0 ? _a : entry.key],
        entry,
        revealedBy: advanceIf(entry.techReveal),
        tradedWith: advanceIf(entry.techCityTrade),
        obsoleteWith: advanceIf(entry.techObsolete),
    });
});
const resourceOf = (0, byClass_1.default)(exports.resourceTable, ({ resource }) => resource);
/** What's known of `feature`, or nothing of one that isn't a resource. */
const knownResource = (feature) => resourceOf(feature);
exports.knownResource = knownResource;
//# sourceMappingURL=resourceTable.js.map