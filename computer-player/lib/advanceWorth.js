"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.learningWorth = exports.advanceWorth = void 0;
const builds_1 = require("../../tables/builds");
const buildingTable_1 = require("../../buildings/buildingTable");
const advanceTable_1 = require("../../science/advanceTable");
const religions_1 = require("../../religion/lib/religions");
const leaderTable_1 = require("../../civilizations/leaderTable");
const religionTable_1 = require("../../religion/religionTable");
const unitTable_1 = require("../../unit/unitTable");
/** What a leader makes of an advance that gives a little of everything. */
const USUAL = 2;
/** What something to do to the land is worth, and a religion nobody has founded. */
const LAND = 5, RELIGION = 3;
/** What an advance that costs so much is worth is halved for one at four times that. */
const USUAL_COST = 60;
/** How many of each thing each advance brings. */
const brings = new Map();
[
    ...unitTable_1.unitTable.map(({ entry }) => entry.prereqTech),
    ...buildingTable_1.buildingTable.map(({ entry }) => entry.prereqTech),
].forEach((key) => {
    var _a;
    if (key !== undefined) {
        brings.set(key, ((_a = brings.get(key)) !== null && _a !== void 0 ? _a : 0) + 1);
    }
});
const forLand = new Set(builds_1.builds
    .filter(({ improvementType }) => improvementType !== undefined)
    .map(({ prereqTech }) => prereqTech));
/**
 * How keen `player` is to learn `AdvanceType` next: by what the table says it's good for and what their leader cares
 *  about, what it brings, and, above all at first, whether their Workers have something new to do with it. Less for
 *  what costs more. Ours, not how the original's decide.
 */
const advanceWorth = (AdvanceType, player, game) => {
    var _a, _b, _c, _d, _e, _f, _g;
    const known = (0, advanceTable_1.knownAdvance)(AdvanceType);
    if (known === undefined) {
        return 0;
    }
    const { cost, entry } = known, likes = (_e = (_d = (_c = (0, leaderTable_1.knownLeader)((_b = (_a = player.civilization()) === null || _a === void 0 ? void 0 : _a.leader()) !== null && _b !== void 0 ? _b : null)) === null || _c === void 0 ? void 0 : _c.entry) === null || _d === void 0 ? void 0 : _d.flavors) !== null && _e !== void 0 ? _e : {}, suits = Object.entries(entry.flavors).reduce((total, [flavor, amount]) => { var _a; return total + (amount * (1 + ((_a = likes[flavor]) !== null && _a !== void 0 ? _a : 0) / 5)) / 10; }, 0), religion = religionTable_1.religionTable.find(({ entry: { techPrereq } }) => techPrereq === entry.key), early = advanceTable_1.eras.indexOf(entry.era) === 0 ? 2 : 1;
    return (((USUAL +
        suits +
        Math.min(3, (_f = brings.get(entry.key)) !== null && _f !== void 0 ? _f : 0) / 2 +
        (forLand.has(entry.key) ? LAND * early : 0) +
        (religion !== undefined && (0, religions_1.foundedAs)(religion, game) === null
            ? RELIGION * (((_g = likes.Religion) !== null && _g !== void 0 ? _g : 0) > 0 ? 2 : 0.5)
            : 0)) *
        2) /
        Math.sqrt(Math.max(1, cost / USUAL_COST)));
};
exports.advanceWorth = advanceWorth;
/** How much more of a scholar's an advance is than a soldier's. */
const learningWorth = (AdvanceType) => {
    var _a, _b, _c, _d;
    const flavors = (_b = (_a = (0, advanceTable_1.knownAdvance)(AdvanceType)) === null || _a === void 0 ? void 0 : _a.entry.flavors) !== null && _b !== void 0 ? _b : {};
    return (((_c = flavors.Science) !== null && _c !== void 0 ? _c : 0) - ((_d = flavors.Military) !== null && _d !== void 0 ? _d : 0)) / 5;
};
exports.learningWorth = learningWorth;
//# sourceMappingURL=advanceWorth.js.map