"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.knownResource = exports.resourceTable = void 0;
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
/** What's known of `feature`, or nothing of one that isn't a resource. */
const knownResource = (feature) => { var _a; return (_a = exports.resourceTable.find(({ resource }) => feature instanceof resource)) !== null && _a !== void 0 ? _a : null; };
exports.knownResource = knownResource;
//# sourceMappingURL=resourceTable.js.map