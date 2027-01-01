"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.moveCapital = void 0;
const greatPeople_1 = require("@civ-clone/core-great-person/greatPeople");
const Yields_1 = require("../../world/Yields");
const Buildings_1 = require("../Buildings");
const capitalChanged_1 = require("@civ-clone/base-city-improvement-rules/lib/capitalChanged");
const isBarbarian_1 = require("@civ-clone/base-civilization-barbarian/isBarbarian");
const cityCulture_1 = require("../../culture/lib/cityCulture");
const religions_1 = require("../../religion/lib/religions");
const reduceYields_1 = require("@civ-clone/core-yield/lib/reduceYields");
/** What `city` has to commend it as a capital: its people first, then what it makes, its culture and religions, and the great people who have settled there. */
const worthOf = (city, game) => {
    var _a, _b;
    const [food, production, commerce] = (0, reduceYields_1.reduceYields)(city.yields(), Yields_1.Food, Yields_1.Production, Yields_1.Trade);
    return (((_b = (_a = game.cityGrowth
        .entries()
        .find((growth) => growth.city() === city)) === null || _a === void 0 ? void 0 : _a.size()) !== null && _b !== void 0 ? _b : 1) *
        4 +
        food +
        production * 3 +
        commerce * 2 +
        (0, cityCulture_1.levelOf)(city, game) +
        (0, religions_1.religionsIn)(city, game).length +
        Object.values((0, greatPeople_1.joinedTo)(city, game)).reduce((total, count) => total + count * 2, 0));
};
/** The Palace of a player who has lost theirs with its city goes up at once in the best they have left. */
const moveCapital = (player, game) => {
    if ((0, isBarbarian_1.default)(player) ||
        (0, capitalChanged_1.capitalOf)(player, Buildings_1.Palace, game.cityImprovements) !== null) {
        return;
    }
    const [best] = game.cities
        .getByPlayer(player)
        .filter((city) => !city.destroyed())
        .map((city) => ({ city, worth: worthOf(city, game) }))
        .sort((a, b) => b.worth - a.worth);
    if (best !== undefined) {
        new Buildings_1.Palace(best.city, game.rules);
    }
};
exports.moveCapital = moveCapital;
exports.default = exports.moveCapital;
//# sourceMappingURL=capital.js.map