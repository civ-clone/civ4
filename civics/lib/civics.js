"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.stillChosen = exports.mayChoose = exports.anarchyFor = exports.hasCivic = exports.civicTotal = exports.fromCivics = exports.civicsOf = exports.civicCalled = exports.civicOptions = void 0;
const civics_1 = require("../../tables/civics");
const advanceTable_1 = require("../../science/advanceTable");
const inForce_1 = require("../../councils/lib/inForce");
const PlayerCivics_1 = require("../PlayerCivics");
const buildings_1 = require("../../buildings/lib/buildings");
/** The kinds of civic, in the tables' order, which is also what each one's upkeep goes by. */
exports.civicOptions = [
    ...new Set(civics_1.civics.map(({ civicOptionType }) => civicOptionType)),
];
const byKey = new Map(civics_1.civics.map((civic) => [civic.key, civic])), 
// What everybody begins with: the one of each kind that nobody has to learn.
first = exports.civicOptions.map((option) => civics_1.civics.find(({ civicOptionType, techPrereq }) => civicOptionType === option && techPrereq === undefined));
const civicCalled = (key) => { var _a; return (_a = byKey.get(key)) !== null && _a !== void 0 ? _a : null; };
exports.civicCalled = civicCalled;
/** How `player` governs: a civic of each kind, in the kinds' order. */
const civicsOf = (player, game) => {
    var _a;
    const chosen = (_a = game.extension(PlayerCivics_1.playerCivics).getByPlayer(player)) === null || _a === void 0 ? void 0 : _a.civics();
    return chosen === undefined
        ? first
        : first.map((begun) => {
            var _a;
            return (_a = chosen
                .map((key) => byKey.get(key))
                .find((civic) => (civic === null || civic === void 0 ? void 0 : civic.civicOptionType) === begun.civicOptionType)) !== null && _a !== void 0 ? _a : begun;
        });
};
exports.civicsOf = civicsOf;
/** What each of `player`'s civics adds of something, by its name. */
const fromCivics = (player, amount, game) => (0, exports.civicsOf)(player, game)
    .map((civic) => { var _a; return [civic.key, (_a = amount(civic)) !== null && _a !== void 0 ? _a : 0]; })
    .filter(([, value]) => value !== 0);
exports.fromCivics = fromCivics;
/** All of that together. */
const civicTotal = (player, amount, game) => (0, exports.fromCivics)(player, amount, game).reduce((total, [, value]) => total + value, 0);
exports.civicTotal = civicTotal;
/** Whether any of `player`'s civics is as `says`. */
const hasCivic = (player, says, game) => (0, exports.civicsOf)(player, game).some((civic) => says(civic) === true);
exports.hasCivic = hasCivic;
/** For how many turns yet there's Anarchy among `player`'s people. */
const anarchyFor = (player, game) => { var _a, _b; return (_b = (_a = game.extension(PlayerCivics_1.playerCivics).getByPlayer(player)) === null || _a === void 0 ? void 0 : _a.anarchy()) !== null && _b !== void 0 ? _b : 0; };
exports.anarchyFor = anarchyFor;
/**
 * Whether `player` knows how to govern by `civic`, or has a wonder that shows them. Where the United Nations has everybody
 *  govern by one, it's that and no other of its kind, whether or not they know how.
 */
const mayChoose = (player, { civicOptionType, key, techPrereq }, game) => {
    const forced = (0, inForce_1.forcedCivics)(game).find((each) => { var _a; return ((_a = byKey.get(each)) === null || _a === void 0 ? void 0 : _a.civicOptionType) === civicOptionType; });
    return forced === undefined
        ? knowsHow(player, { civicOptionType, techPrereq }, game)
        : forced === key;
};
exports.mayChoose = mayChoose;
const knowsHow = (player, { civicOptionType, techPrereq, }, game) => techPrereq === undefined ||
    game.playerResearch.getByPlayer(player).completed((0, advanceTable_1.advanceOf)(techPrereq)) ||
    (0, buildings_1.workingFor)(player, game).some(({ entry }) => entry.civicOption === civicOptionType);
/** What `player` governs by, with the first they may have of its kind in place of any they no longer may: they've lost the wonder that showed them how. */
const stillChosen = (player, game) => (0, exports.civicsOf)(player, game).map((civic) => (0, exports.mayChoose)(player, civic, game)
    ? civic
    : civics_1.civics.find((other) => other.civicOptionType === civic.civicOptionType &&
        (0, exports.mayChoose)(player, other, game)));
exports.stillChosen = stillChosen;
//# sourceMappingURL=civics.js.map