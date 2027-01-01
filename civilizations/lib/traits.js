"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.byTrait = exports.traitTotal = exports.fromTraits = exports.traitsOf = void 0;
const traits_1 = require("../../tables/traits");
const leaderTable_1 = require("../leaderTable");
const byKey = new Map(traits_1.traits.map((trait) => [trait.key, trait]));
/** What `player`'s leader is good at. */
const traitsOf = (player) => {
    var _a, _b, _c, _d;
    return ((_d = (_c = (0, leaderTable_1.knownLeader)((_b = (_a = player.civilization()) === null || _a === void 0 ? void 0 : _a.leader()) !== null && _b !== void 0 ? _b : null)) === null || _c === void 0 ? void 0 : _c.traits) !== null && _d !== void 0 ? _d : []).flatMap((key) => { var _a; return (_a = byKey.get(key)) !== null && _a !== void 0 ? _a : []; });
};
exports.traitsOf = traitsOf;
/** What each of them adds of `kind`, by its name. */
const fromTraits = (player, amount) => (0, exports.traitsOf)(player)
    .map((trait) => { var _a; return [trait.key, (_a = amount(trait)) !== null && _a !== void 0 ? _a : 0]; })
    .filter(([, value]) => value !== 0);
exports.fromTraits = fromTraits;
/** All of that together. */
const traitTotal = (player, amount) => (0, exports.fromTraits)(player, amount).reduce((total, [, value]) => total + value, 0);
exports.traitTotal = traitTotal;
/** Which of `table`, by trait, `player`'s leader has, and how much of it: how much quicker something is to build, say. */
const byTrait = (player, table) => table === undefined ? [] : (0, exports.fromTraits)(player, ({ key }) => table[key]);
exports.byTrait = byTrait;
//# sourceMappingURL=traits.js.map