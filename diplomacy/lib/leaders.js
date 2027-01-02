"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.temperOf = exports.usualLeader = void 0;
const leaders_1 = require("../../tables/leaders");
const leaderTable_1 = require("../../civilizations/leaderTable");
const median = (values) => values.slice().sort((one, other) => one - other)[Math.floor(values.length / 2)];
const own = leaders_1.leaders.filter(({ key }) => key !== 'Barbarian');
/** The middle one of all the leaders' numbers for everything they have one for, by name. */
const usualOf = (read) => {
    const all = own.map((entry) => { var _a; return ((_a = read(entry)) !== null && _a !== void 0 ? _a : {}); }), names = new Set(all.flatMap((numbers) => Object.keys(numbers).filter((name) => typeof numbers[name] === 'number')));
    return Object.fromEntries([...names].map((name) => [
        name,
        median(all.map((numbers) => { var _a; return (_a = numbers[name]) !== null && _a !== void 0 ? _a : 0; })),
    ]));
};
/** Whatever most leaders have for something that isn't a number, which may be nothing. */
const mostOf = (read) => {
    const all = own.map(read), times = (value) => all.filter((each) => each === value).length;
    return all.reduce((most, each) => (times(each) > times(most) ? each : most));
};
/** Who leads a civilization the tables don't have, and so has no numbers: the middle of them all, or what most have. */
exports.usualLeader = {
    ...usualOf((entry) => entry),
    key: 'Usual',
    name: 'Usual',
    contactDelays: usualOf(({ contactDelays }) => contactDelays),
    contactRands: usualOf(({ contactRands }) => contactRands),
    memoryAttitudePercents: usualOf(({ memoryAttitudePercents }) => memoryAttitudePercents),
    memoryDecays: usualOf(({ memoryDecays }) => memoryDecays),
    noWarAttitudeProbs: usualOf(({ noWarAttitudeProbs }) => noWarAttitudeProbs),
    // Each level they feel for somebody that they still refuse something at.
    ...Object.fromEntries([
        ...new Set(own.flatMap((entry) => Object.keys(entry).filter((name) => name.endsWith('AttitudeThreshold')))),
    ].map((name) => [name, mostOf((entry) => entry[name])])),
};
/** The numbers `player`'s leader feels and decides by. */
const temperOf = (player) => { var _a, _b, _c, _d; return (_d = (_c = (0, leaderTable_1.knownLeader)((_b = (_a = player.civilization()) === null || _a === void 0 ? void 0 : _a.leader()) !== null && _b !== void 0 ? _b : null)) === null || _c === void 0 ? void 0 : _c.entry) !== null && _d !== void 0 ? _d : exports.usualLeader; };
exports.temperOf = temperOf;
exports.default = exports.temperOf;
//# sourceMappingURL=leaders.js.map