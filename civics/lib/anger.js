"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.civicAnger = void 0;
const civics_1 = require("./civics");
const CityStrain_1 = require("@civ-clone/base-city-strain/CityStrain");
const civics_2 = require("../../tables/civics");
const defines_1 = require("../../tables/defines");
const draft_1 = require("./draft");
const hurry_1 = require("./hurry");
const isBarbarian_1 = require("@civ-clone/base-civilization-barbarian/isBarbarian");
const resented = civics_2.civics.filter(({ civicPercentAnger }) => civicPercentAnger !== undefined);
/** What `turns` of it left, where each time adds `each`, comes to among `size` people, in thousandths of them. */
const stillHeld = (turns, each, people, size) => turns === 0
    ? 0
    : Math.floor(((Math.floor((turns - 1) / each) + 1) *
        people *
        defines_1.defines.PERCENT_ANGER_DIVISOR) /
        Math.max(1, size)) + 1;
/**
 * How many of `city`'s people are unhappy at how they're governed, in thousandths of them: at being hurried or drafted,
 *  and at not having what others have, and at their ruler having defied a council.
 */
const civicAnger = (city, game) => {
    var _a, _b, _c;
    const player = city.player(), size = game.cityGrowth.getByCity(city).size(), strain = game.extension(CityStrain_1.cityStrains).getByCity(city), own = (0, civics_1.civicsOf)(player, game), others = game.cities.filter((other) => !other.destroyed() &&
        other.player() !== player &&
        !(0, isBarbarian_1.default)(other.player()));
    return [
        [
            stillHeld((_a = strain === null || strain === void 0 ? void 0 : strain.hurried()) !== null && _a !== void 0 ? _a : 0, (0, hurry_1.hurryAngerTurns)(city, game), defines_1.defines.HURRY_POP_ANGER, size),
            'hurried',
        ],
        [
            stillHeld((_b = strain === null || strain === void 0 ? void 0 : strain.drafted()) !== null && _b !== void 0 ? _b : 0, (0, draft_1.draftAngerTurns)(), defines_1.defines.CONSCRIPT_POP_ANGER, size),
            'drafted',
        ],
        [
            stillHeld((_c = strain === null || strain === void 0 ? void 0 : strain.defied()) !== null && _c !== void 0 ? _c : 0, defines_1.defines.DEFY_RESOLUTION_ANGER_DIVISOR, defines_1.defines.DEFY_RESOLUTION_POP_ANGER, size),
            'defied-council',
        ],
        ...resented.map((civic) => [
            own.includes(civic) || others.length === 0
                ? 0
                : Math.floor((civic.civicPercentAnger *
                    others.filter((other) => (0, civics_1.civicsOf)(other.player(), game).includes(civic)).length) /
                    others.length),
            civic.key,
        ]),
    ];
};
exports.civicAnger = civicAnger;
exports.default = exports.civicAnger;
//# sourceMappingURL=anger.js.map